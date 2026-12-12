
"use client";

import {
  calculateCombinedOptimization,
  type CombinedOptimizationResult,
} from "@/lib/pricing/combined-optimizer";
import { calculateRoutingRecommendations } from "@/lib/pricing/routing-engine";
import type { WorkloadLine } from "@/types/workload";
import type { RoutingResult } from "@/lib/pricing/routing-engine";

interface ResultsDashboardProps {
  workloads: WorkloadLine[];
}

const formatUsd = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

export default function ResultsDashboard({
  workloads,
}: ResultsDashboardProps) {
  let result: CombinedOptimizationResult;

  try {
    result = calculateCombinedOptimization(workloads);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to calculate workload costs.";

    return (
      <section className="mt-10 rounded-2xl border border-red-900 bg-red-950/30 p-6">
        <h2 className="text-xl font-semibold text-red-300">
          Calculation failed
        </h2>
        <p className="mt-2 text-sm text-red-200">{message}</p>
        <p className="mt-2 text-sm text-slate-400">
          Check that every provider and model matches the pricing catalog.
        </p>
      </section>
    );
  }

  let routingResults: RoutingResult[] = [];

  try {
    routingResults = calculateRoutingRecommendations(workloads);
  } catch {
    routingResults = [];
  }

  const recommendationMap = new Map(
    routingResults.map((item) => [
      item.workloadId,
      item.recommendations,
    ])
  );

  const totalSavings = result.totalMonthlySavingsUsd;

  const savingsLevers = [
    {
      label: "Model routing",
      amount: result.routingSavingsUsd,
    },
    {
      label: "Prompt caching",
      amount: result.cacheSavingsUsd,
    },
    {
      label: "Batch processing",
      amount: result.batchSavingsUsd,
    },
  ];

  const totalLeverSavings = savingsLevers.reduce(
    (sum, item) => sum + Math.max(0, item.amount),
    0
  );

  const isHighSavings = result.annualSavingsUsd >= 12000;
  const isLowSavings = result.annualSavingsUsd < 600;

  return (
    <section
      id="results"
      className="mt-12 space-y-8"
      aria-labelledby="results-heading"
    >
      <div>
        <p className="text-sm font-semibold tracking-widest text-cyan-400">
          TOKENLENS / ANALYSIS
        </p>

        <h2
          id="results-heading"
          className="mt-2 text-3xl font-bold"
        >
          Your optimization results
        </h2>

        <p className="mt-2 text-slate-400">
          Estimated costs based on your submitted workloads and
          the available model pricing catalog.
        </p>
      </div>

      {/* Savings summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          label="Current monthly spend"
          value={formatUsd(result.baselineMonthlyCostUsd)}
          description="Before optimization"
        />

        <SummaryCard
          label="Optimized monthly spend"
          value={formatUsd(result.optimizedMonthlyCostUsd)}
          description="After estimated optimizations"
        />

        <SummaryCard
          label="Estimated monthly savings"
          value={formatUsd(totalSavings)}
          description={`${formatUsd(result.annualSavingsUsd)} estimated annually`}
          highlight
        />
      </div>

      {/* Savings status */}
      {isHighSavings && (
        <div className="rounded-xl border border-cyan-800 bg-cyan-950/30 p-5">
          <h3 className="font-semibold text-cyan-300">
            Significant savings opportunity
          </h3>
          <p className="mt-2 text-sm text-slate-300">
            Your estimated annual savings exceed $1,000.
            This workload may deserve a deeper cost review.
          </p>
        </div>
      )}

      {isLowSavings && (
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
          <h3 className="font-semibold">
            Your workload is already relatively efficient
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Estimated annual savings are below $50.
            Avoid forcing optimizations that may reduce quality
            without meaningful cost benefits.
          </p>
        </div>
      )}

      {/* Cost comparison */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h3 className="text-lg font-semibold">
          Monthly cost comparison
        </h3>

        <div className="mt-6 space-y-5">
          <CostBar
            label="Current spend"
            amount={result.baselineMonthlyCostUsd}
            maximum={Math.max(
              result.baselineMonthlyCostUsd,
              result.optimizedMonthlyCostUsd,
              0.01
            )}
          />

          <CostBar
            label="Optimized spend"
            amount={result.optimizedMonthlyCostUsd}
            maximum={Math.max(
              result.baselineMonthlyCostUsd,
              result.optimizedMonthlyCostUsd,
              0.01
            )}
          />
        </div>
      </div>

      {/* Savings contribution */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h3 className="text-lg font-semibold">
          Savings contribution
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Estimated monthly savings by optimization lever.
        </p>

        <div className="mt-6 space-y-5">
          {savingsLevers.map((lever) => {
            const percentage =
              totalLeverSavings > 0
                ? (Math.max(0, lever.amount) / totalLeverSavings) * 100
                : 0;

            return (
              <div key={lever.label}>
                <div className="mb-2 flex justify-between gap-4 text-sm">
                  <span className="text-slate-300">
                    {lever.label}
                  </span>
                  <span className="font-medium">
                    {formatUsd(lever.amount)}
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-cyan-400"
                    style={{ width: `${percentage}%` }}
                    role="progressbar"
                    aria-label={`${lever.label} contribution`}
                    aria-valuenow={Math.round(percentage)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-5 text-xs text-slate-500">
          Lever contributions are estimates. Small differences
          may occur due to rounding.
        </p>
      </div>

      {/* Workload breakdown */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h3 className="text-lg font-semibold">
          Workload cost breakdown
        </h3>

        <div className="mt-5 space-y-4">
          {result.breakdown.map((line, index) => (
            <div
              key={line.workloadId}
              className="rounded-xl border border-slate-800 p-4"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <h4 className="font-medium">
                  Workload {index + 1}
                </h4>

                <span className="text-sm font-semibold text-cyan-300">
                  {formatUsd(line.totalSavingsUsd)} saved/month
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Detail
                  label="Current model"
                  value={line.originalModel}
                />
                <Detail
                  label="Optimized model"
                  value={line.optimizedModel}
                />
                <Detail
                  label="Current cost"
                  value={formatUsd(line.baselineCostUsd)}
                />
                <Detail
                  label="Optimized cost"
                  value={formatUsd(line.optimizedCostUsd)}
                />
                <Detail
                  label="Savings"
                  value={`${line.savingsPercent}%`}
                />
                <Detail
                  label="Routing / Cache / Batch"
                  value={[
                    formatUsd(line.routingSavingsUsd),
                    formatUsd(line.cacheSavingsUsd),
                    formatUsd(line.batchSavingsUsd),
                  ].join(" / ")}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Model recommendations */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h3 className="text-lg font-semibold">
          Alternative model recommendations
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Up to three lower-cost alternatives for each workload,
          based on the current task and quality heuristics.
        </p>

        <div className="mt-5 space-y-5">
          {workloads.map((workload, index) => {
            const recommendations =
              recommendationMap.get(workload.id) ?? [];

            return (
              <div key={workload.id}>
                <h4 className="mb-3 font-medium">
                  Workload {index + 1}
                </h4>

                {recommendations.length === 0 ? (
                  <p className="rounded-lg bg-slate-950 p-4 text-sm text-slate-400">
                    No cheaper compatible alternatives found
                    in the current catalog.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {recommendations.map((item, rank) => (
                      <div
                        key={item.modelId}
                        className="rounded-lg border border-slate-800 p-4"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <div>
                            <p className="font-medium">
                              {rank + 1}. {item.model}
                            </p>
                            <p className="text-xs text-slate-400">
                              {item.provider} · {item.tier}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="font-semibold text-cyan-300">
                              {formatUsd(item.monthlyCostUsd)}/mo
                            </p>
                            <p className="text-xs text-slate-400">
                              {item.savingsPercent}% cheaper
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Assumptions */}
      <div className="rounded-2xl border border-amber-900/60 bg-amber-950/20 p-6">
        <h3 className="font-semibold text-amber-200">
          Important assumptions and limitations
        </h3>

        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-300">
          {result.assumptions.map((assumption) => (
            <li key={assumption}>{assumption}</li>
          ))}
        </ul>

        <p className="mt-4 text-xs text-slate-400">
          Results are estimates based on catalog pricing and
          modeled workload assumptions, not guaranteed production savings.
        </p>
      </div>
    </section>
  );
}

function SummaryCard({
  label,
  value,
  description,
  highlight = false,
}: {
  label: string;
  value: string;
  description: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        highlight
          ? "border-cyan-700 bg-cyan-950/30"
          : "border-slate-800 bg-slate-900"
      }`}
    >
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-3 text-2xl font-bold">{value}</p>
      <p className="mt-2 text-xs text-slate-400">{description}</p>
    </div>
  );
}

function CostBar({
  label,
  amount,
  maximum,
}: {
  label: string;
  amount: number;
  maximum: number;
}) {
  const percentage = Math.min(
    100,
    Math.max(0, (amount / maximum) * 100)
  );

  return (
    <div>
      <div className="mb-2 flex justify-between gap-4 text-sm">
        <span className="text-slate-300">{label}</span>
        <span className="font-medium">{formatUsd(amount)}</span>
      </div>

      <div className="h-4 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-cyan-400"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm text-slate-200">
        {value}
      </p>
    </div>
  );
}
