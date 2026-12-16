
import { z } from "zod";
import { NextResponse } from "next/server";

import { workloadLineSchema } from "@/schemas/workload";
import { getModelById } from "@/lib/pricing/model-catalog";
import { calculateCombinedOptimization } from "@/lib/pricing/combined-optimizer";

const embedRequestSchema = z.object({
  provider: z.enum([
    "OpenAI",
    "Anthropic",
    "Google",
    "Mistral",
    "DeepSeek",
    "Groq",
    "Together",
  ]),
  model: z.string().min(1),
  requestsPerMonth: z.number().int().positive(),
  inputTokensPerRequest: z.number().int().positive(),
  outputTokensPerRequest: z.number().int().positive(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = embedRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid workload details." },
        { status: 400 }
      );
    }

    const { provider, model, ...usage } = parsed.data;

    const selectedModel = getModelById(model);

    if (!selectedModel || selectedModel.provider !== provider) {
      return NextResponse.json(
        { error: "Selected model does not match the provider." },
        { status: 400 }
      );
    }

    const workload = workloadLineSchema.parse({
      id: crypto.randomUUID(),
      provider,
      model: selectedModel.id,
      ...usage,
      taskType: "chat",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixPercent: 0,
      batchEligiblePercent: 0,
    });

    const result = calculateCombinedOptimization([workload], {
      committedCapacityEnabled: false,
    });

    return NextResponse.json({
      baselineMonthlyCostUsd: result.baselineMonthlyCostUsd,
      optimizedMonthlyCostUsd: result.optimizedMonthlyCostUsd,
      totalMonthlySavingsUsd: result.totalMonthlySavingsUsd,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to calculate workload cost." },
      { status: 500 }
    );
  }
}
