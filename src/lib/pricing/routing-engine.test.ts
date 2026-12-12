
import { describe, it, expect } from "vitest";
import { calculateRoutingRecommendations } from "./routing-engine";
import type { WorkloadLine } from "@/types/workload";

const createWorkload = (
  overrides: Partial<WorkloadLine> = {}
): WorkloadLine => ({
  id: "routing-test",
  provider: "OpenAI",
  model: "GPT-6.2 Astra",
  requestsPerMonth: 10_000,
  inputTokensPerRequest: 1_000,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "cheapest_that_works",
  repeatedPrefixPercent: 0,
  batchEligiblePercent: 0,
  ...overrides,
});

describe("calculateRoutingRecommendations", () => {
  it("finds cheaper alternatives", () => {
    const result = calculateRoutingRecommendations([
      createWorkload(),
    ]);

    expect(result[0].recommendations.length).toBeGreaterThan(0);

    for (const recommendation of result[0].recommendations) {
      expect(recommendation.monthlyCostUsd).toBeLessThan(
        result[0].currentMonthlyCostUsd
      );
    }
  });

  it("returns no more than three recommendations", () => {
    const result = calculateRoutingRecommendations([
      createWorkload(),
    ]);

    expect(result[0].recommendations.length).toBeLessThanOrEqual(3);
  });

  it("keeps frontier requirement on flagship models", () => {
    const result = calculateRoutingRecommendations([
      createWorkload({
        qualityRequirement: "must_stay_frontier",
      }),
    ]);

    for (const recommendation of result[0].recommendations) {
      expect(recommendation.tier).toBe("flagship");
    }
  });

  it("does not recommend small models for good enough quality", () => {
    const result = calculateRoutingRecommendations([
      createWorkload({
        qualityRequirement: "good_enough",
      }),
    ]);

    for (const recommendation of result[0].recommendations) {
      expect(recommendation.tier).not.toBe("small");
    }
  });

  it("does not recommend small models for code generation", () => {
    const result = calculateRoutingRecommendations([
      createWorkload({
        taskType: "code_generation",
      }),
    ]);

    for (const recommendation of result[0].recommendations) {
      expect(recommendation.tier).not.toBe("small");
    }
  });

  it("calculates savings percentage correctly", () => {
    const result = calculateRoutingRecommendations([
      createWorkload(),
    ]);

    for (const recommendation of result[0].recommendations) {
      const expected =
        (recommendation.monthlySavingsUsd /
          result[0].currentMonthlyCostUsd) *
        100;

      expect(recommendation.savingsPercent).toBeCloseTo(
        expected,
        5
      );
    }
  });

  it("throws an error for an unknown model", () => {
    expect(() =>
      calculateRoutingRecommendations([
        createWorkload({ model: "unknown-model" }),
      ])
    ).toThrow(/Pricing not found/);
  });
});
