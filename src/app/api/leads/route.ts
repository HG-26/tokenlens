
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { getClientIp } from "@/lib/security/client-ip";

const MAX_BODY_SIZE = 16 * 1024;

async function readJsonBody(request: Request): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_SIZE) {
    throw new Error("BODY_TOO_LARGE");
  }

  if (!request.body) {
    throw new Error("INVALID_JSON");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalSize = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalSize += value.byteLength;

      if (totalSize > MAX_BODY_SIZE) {
        await reader.cancel();
        throw new Error("BODY_TOO_LARGE");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalSize);
  let offset = 0;

  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return JSON.parse(new TextDecoder().decode(combined));
  } catch {
    throw new Error("INVALID_JSON");
  }
}

const leadSchema = z.object({
  email: z.string().trim().email().max(254),
  companyName: z.string().trim().max(120).optional(),
  monthlySavingsUsd: z.number().finite().min(0).max(1_000_000),
  annualSavingsUsd: z.number().finite().min(0).max(12_000_000),

  committedCapacityEnabled: z.boolean().default(false),
  committedCapacitySavingsUsd: z.number().finite().min(0).default(0),

  workloads: z.array(
    z.object({
      id: z.string().max(100),
      provider: z.enum([
        "OpenAI", "Anthropic", "Google", "Mistral",
        "DeepSeek", "Groq", "Together",
      ]),
      model: z.string().trim().min(1).max(120),
      requestsPerMonth: z.number().finite().min(0).max(1_000_000_000),
      inputTokensPerRequest: z.number().finite().min(0).max(1_000_000_000),
      outputTokensPerRequest: z.number().finite().min(0).max(1_000_000_000),
      taskType: z.enum([
        "chat", "classification_extraction", "summarisation",
        "code_generation", "rag_qa", "agentic_multi_step",
      ]),
      qualityRequirement: z.enum([
        "must_stay_frontier", "good_enough", "cheapest_that_works",
      ]),
      repeatedPrefixPercent: z.number().finite().min(0).max(100),
      batchEligiblePercent: z.number().finite().min(0).max(100),
    }).strict()
  ).min(1).max(10),
}).strict();

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const leadLimiter =
  redisUrl && redisToken
    ? new Ratelimit({
        redis: new Redis({ url: redisUrl, token: redisToken }),
        limiter: Ratelimit.slidingWindow(5, "1 h"),
        prefix: "tokenlens:leads:ip",
      })
    : null;

export async function POST(request: NextRequest) {
  try {
    if (!leadLimiter) {
      return NextResponse.json(
        { error: "Lead service is temporarily unavailable." },
        { status: 503 }
      );
    }

    const ip = getClientIp(request);

    if (!ip || ip === "unknown") {
      return NextResponse.json(
        { error: "Unable to identify request source." },
        { status: 503 }
      );
    }

    let success: boolean;

    try {
      ({ success } = await leadLimiter.limit(ip));
    } catch (error) {
      console.error("Lead rate limiter failed:", error);

      return NextResponse.json(
        { error: "Lead service is temporarily unavailable." },
        { status: 503 }
      );
    }

    if (!success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    let body: unknown;

    try {
      body = await readJsonBody(request);
    } catch (error) {
      if (error instanceof Error && error.message === "BODY_TOO_LARGE") {
        return NextResponse.json(
          { error: "Request body is too large. Maximum size is 16 KB." },
          { status: 413 }
        );
      }

      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = leadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid lead information.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      email,
      companyName,
      monthlySavingsUsd,
      annualSavingsUsd,
      committedCapacityEnabled,
      committedCapacitySavingsUsd,
      workloads,
    } = parsed.data;

    const supabase = createSupabaseAdmin();

    const { error } = await supabase.from("leads").insert({
      email,
      company_name: companyName || null,
      monthly_savings_usd: monthlySavingsUsd,
      annual_savings_usd: annualSavingsUsd,
      committed_capacity_enabled: committedCapacityEnabled,
      committed_capacity_savings_usd: committedCapacitySavingsUsd,
      workload_snapshot: workloads,
    });

    if (error) {
      console.error("Lead database insertion failed:", error.message);

      return NextResponse.json(
        { error: "Unable to save your information right now." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Lead saved successfully." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Lead API error:", error);

    return NextResponse.json(
      { error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
