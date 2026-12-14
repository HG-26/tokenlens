
import { describe, it, expect } from "vitest";
import { calculateCombinedOptimization } from "./combined-optimizer";
import type { WorkloadLine } from "@/types/workload";

const createWorkload = (
  overrides: Partial<WorkloadLine> = {}
): WorkloadLine => ({
  id: "combined-test",
  provider: "OpenAI",
  model: "GPT-6 Astra",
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

  it("keeps committed capacity disabled by default", () => {
    const result = calculateCombinedOptimization([
      createWorkload(),
    ]);

    expect(result.committedCapacitySavingsUsd).toBe(0);
    expect(result.breakdown[0].committedCapacitySavingsUsd).toBe(0);
  });

  it("does not apply committed capacity discount when disabled", () => {
    const result = calculateCombinedOptimization(
      [createWorkload()],
      { committedCapacityEnabled: false }
    );

    expect(result.committedCapacitySavingsUsd).toBe(0);
  });

  it("applies an assumed 20% discount when committed capacity is enabled", () => {
    const normalResult = calculateCombinedOptimization([
      createWorkload(),
    ]);

    const committedResult = calculateCombinedOptimization(
      [createWorkload()],
      { committedCapacityEnabled: true }
    );

    expect(committedResult.committedCapacitySavingsUsd).toBeGreaterThan(0);

    expect(committedResult.committedCapacitySavingsUsd).toBeCloseTo(
      normalResult.optimizedMonthlyCostUsd * 0.2,
      2
    );
  });

  it("reduces optimized cost by exactly the committed capacity savings", () => {
    const normalResult = calculateCombinedOptimization([
      createWorkload(),
    ]);

    const committedResult = calculateCombinedOptimization(
      [createWorkload()],
      { committedCapacityEnabled: true }
    );

    expect(committedResult.optimizedMonthlyCostUsd).toBeCloseTo(
      normalResult.optimizedMonthlyCostUsd -
        committedResult.committedCapacitySavingsUsd,
      2
    );
  });

  it("keeps total savings consistent after committed capacity is enabled", () => {
    const result = calculateCombinedOptimization(
      [createWorkload()],
      { committedCapacityEnabled: true }
    );

    expect(result.totalMonthlySavingsUsd).toBeCloseTo(
      result.baselineMonthlyCostUsd -
        result.optimizedMonthlyCostUsd,
      2
    );

    expect(result.annualSavingsUsd).toBeCloseTo(
      result.totalMonthlySavingsUsd * 12,
      2
    );
  });
});
