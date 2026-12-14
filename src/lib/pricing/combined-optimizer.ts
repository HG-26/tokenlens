
import type { WorkloadLine } from "@/types/workload";
import { MODEL_CATALOG, getModelById } from "./model-catalog";
import { calculateOptimization } from "./optimization-engine";
import { calculateRoutingRecommendations } from "./routing-engine";

const COMMITTED_CAPACITY_DISCOUNT = 0.20;
const ROUTING_SHARE = 0.70;

export interface CombinedLineResult {
  workloadId: string;
  originalModel: string;
  optimizedModel: string;
  baselineCostUsd: number;
  optimizedCostUsd: number;
  routingSavingsUsd: number;
  cacheSavingsUsd: number;
  batchSavingsUsd: number;
  committedCapacitySavingsUsd: number;
  totalSavingsUsd: number;
  savingsPercent: number;
}

export interface CombinedOptimizationResult {
  baselineMonthlyCostUsd: number;
  optimizedMonthlyCostUsd: number;
  totalMonthlySavingsUsd: number;
  annualSavingsUsd: number;
  routingSavingsUsd: number;
  cacheSavingsUsd: number;
  batchSavingsUsd: number;
  committedCapacitySavingsUsd: number;
  breakdown: CombinedLineResult[];
  assumptions: string[];
}

export interface CombinedOptimizationOptions {
  committedCapacityEnabled?: boolean;
}

const roundUsd = (value: number) =>
  Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;

const EASY_TASKS = [
  "chat",
  "classification_extraction",
  "summarisation",
];

function getBaselineCost(workload: WorkloadLine, modelId: string) {
  const model = getModelById(modelId);

  if (!model) {
    throw new Error(`Model pricing not found: ${modelId}`);
  }

  const inputTokens =
    workload.requestsPerMonth * workload.inputTokensPerRequest;

  const outputTokens =
    workload.requestsPerMonth * workload.outputTokensPerRequest;

  return (
    (inputTokens / 1_000_000) * model.inputPricePerMillion +
    (outputTokens / 1_000_000) * model.outputPricePerMillion
  );
}

function scaleWorkload(
  workload: WorkloadLine,
  share: number,
  modelId: string,
  provider: string
): WorkloadLine {
  const model = getModelById(modelId);

  if (!model) {
    throw new Error(`Model pricing not found: ${modelId}`);
  }

  return {
    ...workload,
    requestsPerMonth: workload.requestsPerMonth * share,
    provider: model.provider,
    model: model.id,
  };
}

export function calculateCombinedOptimization(
  workloads: WorkloadLine[],
  options: CombinedOptimizationOptions = {}
): CombinedOptimizationResult {
  const committedCapacityEnabled =
    options.committedCapacityEnabled ?? false;

  const routingResults = calculateRoutingRecommendations(workloads);
  const breakdown: CombinedLineResult[] = [];

  for (let index = 0; index < workloads.length; index++) {
    const workload = workloads[index];
    const routing = routingResults[index];

    const originalModel = MODEL_CATALOG.find(
      (model) =>
        model.provider === workload.provider &&
        (
          model.id.toLowerCase() === workload.model.trim().toLowerCase() ||
          model.name.toLowerCase() === workload.model.trim().toLowerCase()
        )
    );

    if (!originalModel) {
      throw new Error(`Original model not found for ${workload.id}`);
    }

    const originalCost = getBaselineCost(workload, originalModel.id);

    const routingEligible =
      workload.qualityRequirement === "cheapest_that_works" &&
      EASY_TASKS.includes(workload.taskType);

    // Route only 70% of eligible traffic to a small model.
    const selectedRecommendation = routingEligible
      ? routing.recommendations.find(
          (recommendation) => recommendation.tier === "small"
        )
      : undefined;

    const selectedModel = selectedRecommendation
      ? getModelById(selectedRecommendation.modelId)
      : undefined;

    let routingSavings = 0;
    let cacheSavings = 0;
    let batchSavings = 0;
    let costAfterExistingOptimizations = 0;

    if (selectedModel) {
      const routedShare = ROUTING_SHARE;
      const retainedShare = 1 - routedShare;

      const routedWorkload = scaleWorkload(
        workload,
        routedShare,
        selectedModel.id,
        selectedModel.provider
      );

      const retainedWorkload = scaleWorkload(
        workload,
        retainedShare,
        originalModel.id,
        originalModel.provider
      );

      const routedBaselineCost = getBaselineCost(
        routedWorkload,
        selectedModel.id
      );

      const retainedBaselineCost = getBaselineCost(
        retainedWorkload,
        originalModel.id
      );

      routingSavings = Math.max(
        0,
        originalCost - routedBaselineCost - retainedBaselineCost
      );

      // Run caching and batch optimization separately for each traffic cohort.
      const routedOptimization = calculateOptimization([routedWorkload]);
      const retainedOptimization = calculateOptimization([retainedWorkload]);

      costAfterExistingOptimizations =
        routedOptimization.optimizedMonthlyCostUsd +
        retainedOptimization.optimizedMonthlyCostUsd;

      cacheSavings =
        routedOptimization.cacheSavingsUsd +
        retainedOptimization.cacheSavingsUsd;

      batchSavings =
        routedOptimization.batchSavingsUsd +
        retainedOptimization.batchSavingsUsd;
    } else {
      const optimization = calculateOptimization([workload]);

      costAfterExistingOptimizations =
        optimization.optimizedMonthlyCostUsd;

      cacheSavings = optimization.cacheSavingsUsd;
      batchSavings = optimization.batchSavingsUsd;
    }

    const committedCapacitySavings = committedCapacityEnabled
      ? costAfterExistingOptimizations * COMMITTED_CAPACITY_DISCOUNT
      : 0;

    const optimizedCost = Math.max(
      0,
      costAfterExistingOptimizations - committedCapacitySavings
    );

    const totalSavings = Math.max(0, originalCost - optimizedCost);

    breakdown.push({
      workloadId: workload.id,
      originalModel: originalModel.name,
      optimizedModel: selectedModel
        ? `${selectedModel.name} (70% traffic) + ${originalModel.name} (30% traffic)`
        : originalModel.name,
      baselineCostUsd: roundUsd(originalCost),
      optimizedCostUsd: roundUsd(optimizedCost),
      routingSavingsUsd: roundUsd(routingSavings),
      cacheSavingsUsd: roundUsd(cacheSavings),
      batchSavingsUsd: roundUsd(batchSavings),
      committedCapacitySavingsUsd: roundUsd(
        committedCapacitySavings
      ),
      totalSavingsUsd: roundUsd(totalSavings),
      savingsPercent:
        originalCost > 0
          ? roundUsd((totalSavings / originalCost) * 100)
          : 0,
    });
  }

  const sum = (key: keyof CombinedLineResult) =>
    breakdown.reduce(
      (total, line) => total + Number(line[key]),
      0
    );

  const baselineMonthlyCostUsd = sum("baselineCostUsd");
  const optimizedMonthlyCostUsd = sum("optimizedCostUsd");

  const totalMonthlySavingsUsd = Math.max(
    0,
    baselineMonthlyCostUsd - optimizedMonthlyCostUsd
  );

  return {
    baselineMonthlyCostUsd: roundUsd(baselineMonthlyCostUsd),
    optimizedMonthlyCostUsd: roundUsd(optimizedMonthlyCostUsd),
    totalMonthlySavingsUsd: roundUsd(totalMonthlySavingsUsd),
    annualSavingsUsd: roundUsd(totalMonthlySavingsUsd * 12),
    routingSavingsUsd: roundUsd(sum("routingSavingsUsd")),
    cacheSavingsUsd: roundUsd(sum("cacheSavingsUsd")),
    batchSavingsUsd: roundUsd(sum("batchSavingsUsd")),
    committedCapacitySavingsUsd: roundUsd(
      sum("committedCapacitySavingsUsd")
    ),
    breakdown,
    assumptions: [
      "For eligible easy workloads with cheapest_that_works quality, 70% of requests are routed to the cheapest eligible small model and 30% remain on the original model.",
      "Routing is not applied when no eligible small model is available.",
      "Task and model-tier compatibility rules are heuristics, not measured quality guarantees.",
      "Caching and batch optimization are calculated separately for each routing cohort to avoid applying savings to the wrong traffic share.",
      "Caching applies only to the non-batch traffic share.",
      "Batch pricing applies only when provider-specific batch prices are available.",
      "Provider-specific cache eligibility, minimum prefix sizes and batch restrictions must be checked before production use.",
      "Committed capacity applies an assumed flat 20% discount to the remaining cost after routing, caching and batch optimization. This is an estimate, not a guaranteed provider discount.",
    ],
  };
}
