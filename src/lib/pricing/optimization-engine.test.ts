
import { describe, it, expect } from "vitest";
import { calculateOptimization } from "./optimization-engine";
import type { WorkloadLine } from "@/types/workload";

const createWorkload = (
  overrides: Partial<WorkloadLine> = {}
): WorkloadLine => ({
  id: "optimization-test",
  provider: "OpenAI",
  model: "GPT-6 Luna",
  requestsPerMonth: 10_000,
  inputTokensPerRequest: 1_000,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixPercent: 0,
  batchEligiblePercent: 0,
  ...overrides,
});

describe("calculateOptimization", () => {
  it("returns baseline cost when no optimization is enabled", () => {
    const result = calculateOptimization([createWorkload()]);

    expect(result.baselineMonthlyCostUsd).toBe(1.75);
    expect(result.optimizedMonthlyCostUsd).toBe(1.75);
    expect(result.totalMonthlySavingsUsd).toBe(0);
  });

  it("calculates prompt caching savings", () => {
    const result = calculateOptimization([
      createWorkload({ repeatedPrefixPercent: 50 }),
    ]);

    expect(result.cacheSavingsUsd).toBe(0.225);
    expect(result.batchSavingsUsd).toBe(0);
    expect(result.optimizedMonthlyCostUsd).toBe(1.525);
  });

  it("does not invent batch savings when batch pricing is unavailable", () => {
    const result = calculateOptimization([
      createWorkload({
        provider: "Google",
        model: "Gemini 3.1 Flash-Lite",
        batchEligiblePercent: 100,
      }),
    ]);

    expect(result.batchSavingsUsd).toBe(0);
    expect(result.cacheSavingsUsd).toBe(0);
    expect(result.optimizedMonthlyCostUsd).toBe(
      result.baselineMonthlyCostUsd
    );
  });

  it("does not apply caching or batch savings without batch pricing", () => {
    const result = calculateOptimization([
      createWorkload({
        provider: "Google",
        model: "Gemini 3.1 Flash-Lite",
        repeatedPrefixPercent: 50,
        batchEligiblePercent: 100,
      }),
    ]);

    expect(result.cacheSavingsUsd).toBe(0);
    expect(result.batchSavingsUsd).toBe(0);
    expect(result.optimizedMonthlyCostUsd).toBe(
      result.baselineMonthlyCostUsd
    );
  });

  it("does not invent caching savings when cached pricing is missing", () => {
    const result = calculateOptimization([
      createWorkload({
        provider: "Together",
        model: "Qwen3.8 Flash",
        repeatedPrefixPercent: 50,
      }),
    ]);

    expect(result.cacheSavingsUsd).toBe(0);
  });

  it("rejects percentages above 100", () => {
    expect(() =>
      calculateOptimization([
        createWorkload({ batchEligiblePercent: 120 }),
      ])
    ).toThrow(/between 0 and 100/);
  });

  it("calculates annual savings from monthly savings", () => {
    const result = calculateOptimization([
      createWorkload({ repeatedPrefixPercent: 50 }),
    ]);

    expect(result.annualSavingsUsd).toBe(2.7);
  });

  it("does not double-count caching and batch savings on the same traffic", () => {
    const workload = createWorkload({
      repeatedPrefixPercent: 50,
      batchEligiblePercent: 40,
    });

    const result = calculateOptimization([workload]);

    const expectedSavings =
      result.cacheSavingsUsd + result.batchSavingsUsd;

    expect(result.totalMonthlySavingsUsd).toBeCloseTo(
      expectedSavings,
      5
    );

    expect(result.optimizedMonthlyCostUsd).toBeCloseTo(
      result.baselineMonthlyCostUsd - expectedSavings,
      5
    );
  });
});
