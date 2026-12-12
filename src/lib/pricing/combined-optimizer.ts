
import type { WorkloadLine } from "@/types/workload";
import { MODEL_CATALOG, getModelById } from "./model-catalog";
import { calculateOptimization } from "./optimization-engine";
import { calculateRoutingRecommendations } from "./routing-engine";

export interface CombinedLineResult {
  workloadId: string;
  originalModel: string;
  optimizedModel: string;
  baselineCostUsd: number;
  optimizedCostUsd: number;
  routingSavingsUsd: number;
  cacheSavingsUsd: number;
  batchSavingsUsd: number;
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
  breakdown: CombinedLineResult[];
  assumptions: string[];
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

export function calculateCombinedOptimization(
  workloads: WorkloadLine[]
): CombinedOptimizationResult {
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

    // Routing is considered only for easy tasks where
    // the user accepts the cheapest model that works.
    const routingEligible =
      workload.qualityRequirement === "cheapest_that_works" &&
      EASY_TASKS.includes(workload.taskType);

    const selectedRecommendation = routingEligible
      ? routing.recommendations[0]
      : undefined;

    const selectedModel = selectedRecommendation
      ? getModelById(selectedRecommendation.modelId)
      : originalModel;

    if (!selectedModel) {
      throw new Error("Selected routing model was not found.");
    }

    const routedWorkload: WorkloadLine = {
      ...workload,
      provider: selectedModel.provider,
      model: selectedModel.id,
    };

    const originalCost = getBaselineCost(
      workload,
      originalModel.id
    );

    const routedBaselineCost = getBaselineCost(
      workload,
      selectedModel.id
    );

    const optimization = calculateOptimization([routedWorkload]);

    const optimizedCost =
      optimization.optimizedMonthlyCostUsd;

    const routingSavings = Math.max(
      0,
      originalCost - routedBaselineCost
    );

    const cacheSavings = optimization.cacheSavingsUsd;
    const batchSavings = optimization.batchSavingsUsd;

    const totalSavings = Math.max(
      0,
      originalCost - optimizedCost
    );

    breakdown.push({
      workloadId: workload.id,
      originalModel: originalModel.name,
      optimizedModel: selectedModel.name,
      baselineCostUsd: roundUsd(originalCost),
      optimizedCostUsd: roundUsd(optimizedCost),
      routingSavingsUsd: roundUsd(routingSavings),
      cacheSavingsUsd: roundUsd(cacheSavings),
      batchSavingsUsd: roundUsd(batchSavings),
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
    breakdown,
    assumptions: [
      "Model routing is applied to the entire workload only when the task is classified as easy and quality requirement is cheapest_that_works.",
      "Task and model-tier compatibility rules are heuristics, not measured quality guarantees.",
      "Caching applies only to the non-batch traffic share.",
      "Batch pricing applies only when the provider-specific batch prices are available.",
      "Provider-specific cache eligibility, minimum prefix sizes and batch restrictions must be checked before production use.",
    ],
  };
}
