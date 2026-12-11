import { z } from "zod";

export const extractedWorkloadSchema = z.object({
  provider: z.enum([
    "OpenAI",
    "Anthropic",
    "Google",
    "Mistral",
    "DeepSeek",
    "Groq",
    "Together",
  ]).nullable(),

  model: z.string().nullable(),

  requestsPerMonth: z.number().int().positive().nullable(),
  inputTokensPerRequest: z.number().int().positive().nullable(),
  outputTokensPerRequest: z.number().int().positive().nullable(),

  taskType: z.enum([
    "chat",
    "classification_extraction",
    "summarisation",
    "code_generation",
    "rag_qa",
    "agentic_multi_step",
  ]).nullable(),

  qualityRequirement: z.enum([
    "must_stay_frontier",
    "good_enough",
    "cheapest_that_works",
  ]).nullable(),

  repeatedPrefixPercent: z.number().min(0).max(100).nullable(),
  batchEligiblePercent: z.number().min(0).max(100).nullable(),

  inferredFields: z.array(z.string()),
  missingFields: z.array(z.string()),
});

export const aiIntakeResponseSchema = z.object({
  workloads: z.array(extractedWorkloadSchema).min(1).max(10),
});

export const aiIntakeRequestSchema = z.object({
  description: z.string().trim().min(20).max(4000),
});

export type ExtractedWorkload = z.infer<typeof extractedWorkloadSchema>;
export type AIIntakeResponse = z.infer<typeof aiIntakeResponseSchema>;