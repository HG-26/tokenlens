
import { describe, it, expect } from "vitest";
import { calculateCurrentSpend } from "./cost-engine";
import type { WorkloadLine } from "@/types/workload";

const createWorkload = (
  overrides: Partial<WorkloadLine> = {}
): WorkloadLine => ({
  id: "test-1",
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

describe("calculateCurrentSpend", () => {
  it("calculates input and output costs correctly", () => {
    const result = calculateCurrentSpend([
      createWorkload(),
    ]);

    expect(result.totalMonthlyCostUsd).toBe(1.75);
    expect(result.totalAnnualCostUsd).toBe(21);
  });

  it("calculates monthly token volume correctly", () => {
    const result = calculateCurrentSpend([
      createWorkload(),
    ]);

    expect(result.totalMonthlyInputTokens).toBe(10_000_000);
    expect(result.totalMonthlyOutputTokens).toBe(5_000_000);
  });

  it("returns separate input and output cost breakdown", () => {
    const result = calculateCurrentSpend([
      createWorkload(),
    ]);

    expect(result.breakdown[0].inputCostUsd).toBe(0.5);
    expect(result.breakdown[0].outputCostUsd).toBe(1.25);
    expect(result.breakdown[0].totalCostUsd).toBe(1.75);
  });

  it("supports multiple workload lines", () => {
    const result = calculateCurrentSpend([
      createWorkload({ id: "test-1" }),
      createWorkload({
        id: "test-2",
        requestsPerMonth: 20_000,
      }),
    ]);

    expect(result.breakdown).toHaveLength(2);
    expect(result.totalMonthlyCostUsd).toBe(5.25);
  });

  it("returns zero cost for zero requests", () => {
    const result = calculateCurrentSpend([
      createWorkload({ requestsPerMonth: 0 }),
    ]);

    expect(result.totalMonthlyCostUsd).toBe(0);
  });

  it("throws an error for an unknown model", () => {
    expect(() =>
      calculateCurrentSpend([
        createWorkload({ model: "unknown-model" }),
      ])
    ).toThrow(/Pricing not found/);
  });

  it("throws an error for negative token values", () => {
    expect(() =>
      calculateCurrentSpend([
        createWorkload({ inputTokensPerRequest: -100 }),
      ])
    ).toThrow(/Invalid token or request values/);
  });
});
