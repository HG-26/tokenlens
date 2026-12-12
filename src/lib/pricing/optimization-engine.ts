
import type { WorkloadLine } from "@/types/workload";
import { MODEL_CATALOG } from "./model-catalog";

export interface OptimizationLineResult {
  workloadId: string;
  model: string;
  baselineCostUsd: number;
  optimizedCostUsd: number;
  cacheSavingsUsd: number;
  batchSavingsUsd: number;
}

export interface OptimizationResult {
  baselineMonthlyCostUsd: number;
  optimizedMonthlyCostUsd: number;
  totalMonthlySavingsUsd: number;
  annualSavingsUsd: number;
  cacheSavingsUsd: number;
  batchSavingsUsd: number;
  breakdown: OptimizationLineResult[];
}

const roundUsd = (value: number) =>
  Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;

function validatePercentage(value: number, field: string) {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new Error(`${field} must be between 0 and 100.`);
  }
}

export function calculateOptimization(
  workloads: WorkloadLine[]
): OptimizationResult {
  const breakdown: OptimizationLineResult[] = [];

  for (const workload of workloads) {
    validatePercentage(
      workload.repeatedPrefixPercent,
      "Repeated prefix percentage"
    );

    validatePercentage(
      workload.batchEligiblePercent,
      "Batch eligible percentage"
    );

    const model = MODEL_CATALOG.find(
      (item) =>
        item.provider === workload.provider &&
        (
          item.id.toLowerCase() === workload.model.trim().toLowerCase() ||
          item.name.toLowerCase() === workload.model.trim().toLowerCase()
        )
    );

    if (!model) {
      throw new Error(
        `Pricing not found for ${workload.provider} model "${workload.model}".`
      );
    }

    const requests = workload.requestsPerMonth;
    const inputTokens = requests * workload.inputTokensPerRequest;
    const outputTokens = requests * workload.outputTokensPerRequest;

    if (
      [requests, inputTokens, outputTokens].some(
        (value) => !Number.isFinite(value) || value < 0
      )
    ) {
      throw new Error(`Invalid workload values for ${workload.id}.`);
    }

    const baselineInputCost =
      (inputTokens / 1_000_000) * model.inputPricePerMillion;

    const baselineOutputCost =
      (outputTokens / 1_000_000) * model.outputPricePerMillion;

    const baselineCost = baselineInputCost + baselineOutputCost;

    // Batch traffic is a separate cohort.
    const batchShare = workload.batchEligiblePercent / 100;
    const onlineShare = 1 - batchShare;

    const batchInputTokens = inputTokens * batchShare;
    const batchOutputTokens = outputTokens * batchShare;

    const onlineInputTokens = inputTokens * onlineShare;

    // Caching applies only to online traffic, not batch traffic.
    const cachedInputTokens =
      onlineInputTokens * (workload.repeatedPrefixPercent / 100);

    const normalInputTokens =
      onlineInputTokens - cachedInputTokens;

    const normalInputCost =
      (normalInputTokens / 1_000_000) *
      model.inputPricePerMillion;

    const cachedInputCost =
      model.cachedInputPricePerMillion !== undefined
        ? (cachedInputTokens / 1_000_000) *
          model.cachedInputPricePerMillion
        : (cachedInputTokens / 1_000_000) *
          model.inputPricePerMillion;

    const onlineOutputCost =
      (outputTokens * onlineShare / 1_000_000) *
      model.outputPricePerMillion;

    const batchInputPrice =
      model.batchInputPricePerMillion ??
      model.inputPricePerMillion;

    const batchOutputPrice =
      model.batchOutputPricePerMillion ??
      model.outputPricePerMillion;

    const batchInputCost =
      (batchInputTokens / 1_000_000) * batchInputPrice;

    const batchOutputCost =
      (batchOutputTokens / 1_000_000) * batchOutputPrice;

    const optimizedCost =
      normalInputCost +
      cachedInputCost +
      onlineOutputCost +
      batchInputCost +
      batchOutputCost;

    const cacheSavings =
      model.cachedInputPricePerMillion !== undefined
        ? (cachedInputTokens / 1_000_000) *
          (model.inputPricePerMillion -
            model.cachedInputPricePerMillion)
        : 0;

    const batchSavings =
      (batchInputTokens / 1_000_000) *
        (model.inputPricePerMillion - batchInputPrice) +
      (batchOutputTokens / 1_000_000) *
        (model.outputPricePerMillion - batchOutputPrice);

    breakdown.push({
      workloadId: workload.id,
      model: model.name,
      baselineCostUsd: roundUsd(baselineCost),
      optimizedCostUsd: roundUsd(optimizedCost),
      cacheSavingsUsd: roundUsd(Math.max(0, cacheSavings)),
      batchSavingsUsd: roundUsd(Math.max(0, batchSavings)),
    });
  }

  const baselineMonthlyCostUsd = breakdown.reduce(
    (sum, line) => sum + line.baselineCostUsd,
    0
  );

  const optimizedMonthlyCostUsd = breakdown.reduce(
    (sum, line) => sum + line.optimizedCostUsd,
    0
  );

  const cacheSavingsUsd = breakdown.reduce(
    (sum, line) => sum + line.cacheSavingsUsd,
    0
  );

  const batchSavingsUsd = breakdown.reduce(
    (sum, line) => sum + line.batchSavingsUsd,
    0
  );

  const totalMonthlySavingsUsd = Math.max(
    0,
    baselineMonthlyCostUsd - optimizedMonthlyCostUsd
  );

  return {
    baselineMonthlyCostUsd: roundUsd(baselineMonthlyCostUsd),
    optimizedMonthlyCostUsd: roundUsd(optimizedMonthlyCostUsd),
    totalMonthlySavingsUsd: roundUsd(totalMonthlySavingsUsd),
    annualSavingsUsd: roundUsd(totalMonthlySavingsUsd * 12),
    cacheSavingsUsd: roundUsd(cacheSavingsUsd),
    batchSavingsUsd: roundUsd(batchSavingsUsd),
    breakdown,
  };
}
