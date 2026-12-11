
import { z } from "zod";

export const workloadLineSchema = z.object({
  id: z.string(),

  provider: z.enum([
    "OpenAI",
    "Anthropic",
    "Google",
    "Mistral",
    "DeepSeek",
    "Groq",
    "Together",
  ]),

  model: z.string(),
  requestsPerMonth: z.number().int().positive(),

  inputTokensPerRequest: z.number().int().positive(),

  outputTokensPerRequest: z.number().int().positive(),

  taskType: z.enum([
    "chat",
    "classification_extraction",
    "summarisation",
    "code_generation",
    "rag_qa",
    "agentic_multi_step",
  ]),

  qualityRequirement: z.enum([
    "must_stay_frontier",
    "good_enough",
    "cheapest_that_works",
  ]),

  repeatedPrefixPercent: z.number().min(0).max(100),

  batchEligiblePercent: z.number().min(0).max(100),
});

export const workloadFormSchema = z.object({
  workloads: z.array(workloadLineSchema).min(1),
});

export type WorkloadFormValues = z.infer<
  typeof workloadFormSchema
>;
