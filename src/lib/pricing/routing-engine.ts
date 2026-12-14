
import type { WorkloadLine, TaskType } from "@/types/workload";
import {
  MODEL_CATALOG,
  type ModelPricing,
} from "./model-catalog";

export interface RoutingRecommendation {
  modelId: string;
  model: string;
  provider: string;
  tier: ModelPricing["tier"];
  monthlyCostUsd: number;
  monthlySavingsUsd: number;
  savingsPercent: number;
  tradeoff: string;
}

export interface RoutingResult {
  workloadId: string;
  currentModel: string;
  currentMonthlyCostUsd: number;
  recommendations: RoutingRecommendation[];
}

const roundUsd = (value: number) =>
  Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;

const tierRank = {
  flagship: 3,
  mid: 2,
  small: 1,
};

function supportsTask(
  tier: ModelPricing["tier"],
  task: TaskType
): boolean {
  if (tier === "flagship") return true;

  if (tier === "mid") {
    return task !== "agentic_multi_step";
  }

  return [
    "chat",
    "classification_extraction",
    "summarisation",
  ].includes(task);
}

function isQualityCompatible(
  candidate: ModelPricing,
  requirement: WorkloadLine["qualityRequirement"]
): boolean {
  if (requirement === "must_stay_frontier") {
    return candidate.tier === "flagship";
  }

  if (requirement === "good_enough") {
    return candidate.tier !== "small";
  }

  return true;
}

function getTradeoff(tier: ModelPricing["tier"]): string {
  switch (tier) {
    case "flagship":
      return "Higher-cost option with the strongest capability tier in this catalog. Better suited when complex reasoning or quality is a priority.";

    case "mid":
      return "Balances cost and capability. Lower cost than flagship models, but may have less headroom for complex tasks.";

    case "small":
      return "Lowest-cost tier, suitable for simpler and repetitive tasks. May be less capable on complex tasks, so validate output quality before switching.";
  }
}

function calculateMonthlyCost(
  workload: WorkloadLine,
  model: ModelPricing
): number {
  const inputTokens =
    workload.requestsPerMonth * workload.inputTokensPerRequest;

  const outputTokens =
    workload.requestsPerMonth * workload.outputTokensPerRequest;

  return (
    (inputTokens / 1_000_000) * model.inputPricePerMillion +
    (outputTokens / 1_000_000) * model.outputPricePerMillion
  );
}

function findCurrentModel(workload: WorkloadLine): ModelPricing {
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

  return model;
}

export function calculateRoutingRecommendations(
  workloads: WorkloadLine[]
): RoutingResult[] {
  return workloads.map((workload) => {
    if (
      !Number.isFinite(workload.requestsPerMonth) ||
      !Number.isFinite(workload.inputTokensPerRequest) ||
      !Number.isFinite(workload.outputTokensPerRequest) ||
      workload.requestsPerMonth < 0 ||
      workload.inputTokensPerRequest < 0 ||
      workload.outputTokensPerRequest < 0
    ) {
      throw new Error(`Invalid workload values for ${workload.id}.`);
    }

    const currentModel = findCurrentModel(workload);
    const currentCost = calculateMonthlyCost(workload, currentModel);

    const recommendations = MODEL_CATALOG
      .filter((candidate) => {
        if (candidate.id === currentModel.id) return false;

        if (
          !isQualityCompatible(
            candidate,
            workload.qualityRequirement
          )
        ) {
          return false;
        }

        if (!supportsTask(candidate.tier, workload.taskType)) {
          return false;
        }

        // Avoid suggesting a higher tier than the current model.
        if (
          tierRank[candidate.tier] >
          tierRank[currentModel.tier]
        ) {
          return false;
        }

        const candidateCost = calculateMonthlyCost(
          workload,
          candidate
        );

        return candidateCost < currentCost;
      })
      .map((candidate) => {
        const monthlyCost = calculateMonthlyCost(
          workload,
          candidate
        );

        const savings = currentCost - monthlyCost;

        return {
          modelId: candidate.id,
          model: candidate.name,
          provider: candidate.provider,
          tier: candidate.tier,
          monthlyCostUsd: roundUsd(monthlyCost),
          monthlySavingsUsd: roundUsd(savings),
          savingsPercent: roundUsd(
            (savings / currentCost) * 100
          ),
          tradeoff: getTradeoff(candidate.tier),
        };
      })
      .sort(
        (a, b) => a.monthlyCostUsd - b.monthlyCostUsd
      )
      .slice(0, 3);

    return {
      workloadId: workload.id,
      currentModel: currentModel.name,
      currentMonthlyCostUsd: roundUsd(currentCost),
      recommendations,
    };
  });
}
