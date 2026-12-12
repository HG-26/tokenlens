
import type { WorkloadLine } from "@/types/workload";
import {
  MODEL_CATALOG,
  type ModelPricing,
} from "./model-catalog";

export interface WorkloadCostBreakdown {
  workloadId: string;
  provider: string;
  model: string;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  inputCostUsd: number;
  outputCostUsd: number;
  totalCostUsd: number;
}

export interface CurrentSpendResult {
  totalMonthlyCostUsd: number;
  totalAnnualCostUsd: number;
  totalMonthlyInputTokens: number;
  totalMonthlyOutputTokens: number;
  breakdown: WorkloadCostBreakdown[];
}

function roundUsd(value: number): number {
  return Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
}

function findPricing(workload: WorkloadLine): ModelPricing {
  const normalize = (value: string) =>
    value.trim().toLowerCase();

  const model = MODEL_CATALOG.find(
    (item) =>
      item.provider === workload.provider &&
      (
        normalize(item.id) === normalize(workload.model) ||
        normalize(item.name) === normalize(workload.model)
      )
  );

  if (!model) {
    throw new Error(
      `Pricing not found for ${workload.provider} model "${workload.model}".`
    );
  }

  return model;
}

function validateWorkload(workload: WorkloadLine): void {
  const values = [
    workload.requestsPerMonth,
    workload.inputTokensPerRequest,
    workload.outputTokensPerRequest,
  ];

  if (
    values.some(
      (value) => !Number.isFinite(value) || value < 0
    )
  ) {
    throw new Error(
      `Invalid token or request values for workload ${workload.id}.`
    );
  }
}

export function calculateCurrentSpend(
  workloads: WorkloadLine[]
): CurrentSpendResult {
  const breakdown: WorkloadCostBreakdown[] = [];

  for (const workload of workloads) {
    validateWorkload(workload);

    const pricing = findPricing(workload);

    const monthlyInputTokens =
      workload.requestsPerMonth *
      workload.inputTokensPerRequest;

    const monthlyOutputTokens =
      workload.requestsPerMonth *
      workload.outputTokensPerRequest;

    const inputCostUsd =
      (monthlyInputTokens / 1_000_000) *
      pricing.inputPricePerMillion;

    const outputCostUsd =
      (monthlyOutputTokens / 1_000_000) *
      pricing.outputPricePerMillion;

    const totalCostUsd = inputCostUsd + outputCostUsd;

    breakdown.push({
      workloadId: workload.id,
      provider: workload.provider,
      model: pricing.name,
      monthlyInputTokens,
      monthlyOutputTokens,
      inputCostUsd: roundUsd(inputCostUsd),
      outputCostUsd: roundUsd(outputCostUsd),
      totalCostUsd: roundUsd(totalCostUsd),
    });
  }

  const totalMonthlyCostUsd = breakdown.reduce(
    (total, line) => total + line.totalCostUsd,
    0
  );

  const totalMonthlyInputTokens = breakdown.reduce(
    (total, line) => total + line.monthlyInputTokens,
    0
  );

  const totalMonthlyOutputTokens = breakdown.reduce(
    (total, line) => total + line.monthlyOutputTokens,
    0
  );

  return {
    totalMonthlyCostUsd: roundUsd(totalMonthlyCostUsd),
    totalAnnualCostUsd: roundUsd(totalMonthlyCostUsd * 12),
    totalMonthlyInputTokens,
    totalMonthlyOutputTokens,
    breakdown,
  };
}
