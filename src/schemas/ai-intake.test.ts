
import { describe, it, expect } from "vitest";
import {
  aiIntakeResponseSchema,
  extractedWorkloadSchema,
} from "./ai-intake";

const validWorkload = {
  provider: "OpenAI",
  model: "GPT-6 Luna",
  requestsPerMonth: 10_000,
  inputTokensPerRequest: 1_000,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixPercent: 50,
  batchEligiblePercent: 20,
  inferredFields: [],
  missingFields: [],
};

describe("AI intake output validation", () => {
  it("accepts a valid extracted workload", () => {
    const result = extractedWorkloadSchema.safeParse(validWorkload);

    expect(result.success).toBe(true);
  });

  it("rejects invalid provider and task type values", () => {
    const result = extractedWorkloadSchema.safeParse({
      ...validWorkload,
      provider: "UnknownProvider",
      taskType: "unknown_task",
    });

    expect(result.success).toBe(false);
  });

  it("rejects percentages outside the 0–100 range", () => {
    const result = extractedWorkloadSchema.safeParse({
      ...validWorkload,
      repeatedPrefixPercent: 150,
    });

    expect(result.success).toBe(false);
  });

  it("rejects more than 10 extracted workloads", () => {
    const result = aiIntakeResponseSchema.safeParse({
      workloads: Array(11).fill(validWorkload),
    });

    expect(result.success).toBe(false);
  });
});
