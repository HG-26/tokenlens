
import { describe, it, expect } from "vitest";
import { calculateCombinedOptimization } from "./combined-optimizer";
import type { WorkloadLine } from "@/types/workload";

const createWorkload = (
  overrides: Partial<WorkloadLine> = {}
): WorkloadLine => ({
  id: "combined-test",
  provider: "OpenAI",
  model: "GPT-6.2 Astra",
  requestsPerMonth: 10_000,
  inputTokensPerRequest: 1_000,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "cheapest_that_works",
  repeatedPrefixPercent: 50,
  batchEligiblePercent: 20,
  ...overrides,
});

describe("calculateCombinedOptimization", () => {
  it("returns a valid combined cost result", () => {
    const result = calculateCombinedOptimization([
      createWorkload(),
    ]);

    expect(result.baselineMonthlyCostUsd).toBeGreaterThan(0);
    expect(result.optimizedMonthlyCostUsd).toBeGreaterThanOrEqual(0);
  });

  it("calculates annual savings from monthly savings", () => {
    const result = calculateCombinedOptimization([
      createWorkload(),
    ]);

    expect(result.annualSavingsUsd).toBeCloseTo(
      result.totalMonthlySavingsUsd * 12,
      5
    );
  });

  it("does not route frontier workloads", () => {
    const result = calculateCombinedOptimization([
      createWorkload({
        qualityRequirement: "must_stay_frontier",
      }),
    ]);

    expect(result.breakdown[0].optimizedModel).toBe(
      result.breakdown[0].originalModel
    );
  });

  it("does not route code generation to small models", () => {
    const result = calculateCombinedOptimization([
      createWorkload({
        taskType: "code_generation",
      }),
    ]);

    expect(result.breakdown[0].optimizedModel).toBe(
      result.breakdown[0].originalModel
    );
  });

  it("keeps total savings consistent with baseline and optimized cost", () => {
    const result = calculateCombinedOptimization([
      createWorkload(),
    ]);

    expect(result.totalMonthlySavingsUsd).toBeCloseTo(
      result.baselineMonthlyCostUsd -
        result.optimizedMonthlyCostUsd,
      5
    );
  });

  it("does not produce negative savings", () => {
    const result = calculateCombinedOptimization([
      createWorkload(),
    ]);

    expect(result.totalMonthlySavingsUsd).toBeGreaterThanOrEqual(0);
  });
});
