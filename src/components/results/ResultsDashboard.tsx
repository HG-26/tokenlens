
"use client";

import { useState, type FormEvent } from "react";

import {
  calculateCombinedOptimization,
  type CombinedOptimizationResult,
} from "@/lib/pricing/combined-optimizer";

import {
  calculateRoutingRecommendations,
  type RoutingResult,
} from "@/lib/pricing/routing-engine";

import type { WorkloadLine } from "@/types/workload";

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
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [leadStatus, setLeadStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isSharing, setIsSharing] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [shareUrl, setShareUrl] = useState("");

  const [committedCapacityEnabled, setCommittedCapacityEnabled] =
    useState(false);

  const [alertEmail, setAlertEmail] = useState("");
  const [alertStatus, setAlertStatus] = useState("");
  const [isAlertSubmitting, setIsAlertSubmitting] = useState(false);
  const [hasAlertSubscription, setHasAlertSubscription] = useState(false);

  let result: CombinedOptimizationResult;

  try {
    result = calculateCombinedOptimization(workloads, {
      committedCapacityEnabled,
    });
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
    { label: "Model routing", amount: result.routingSavingsUsd },
    { label: "Prompt caching", amount: result.cacheSavingsUsd },
    { label: "Batch processing", amount: result.batchSavingsUsd },
    {
      label: "Committed capacity (20%)",
      amount: result.committedCapacitySavingsUsd,
    },
  ];

  const totalLeverSavings = savingsLevers.reduce(
    (sum, item) => sum + Math.max(0, item.amount),
    0
  );

  const isHighSavings =
    result.baselineMonthlyCostUsd - result.optimizedMonthlyCostUsd > 1000;

  const isLowSavings = totalSavings < 50;

  async function handleShareReport() {
    if (isSharing) return;

    setIsSharing(true);
    setShareStatus("");
    setShareUrl("");

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          baselineMonthlyCostUsd: result.baselineMonthlyCostUsd,
          optimizedMonthlyCostUsd: result.optimizedMonthlyCostUsd,
          monthlySavingsUsd: result.totalMonthlySavingsUsd,
          annualSavingsUsd: result.annualSavingsUsd,
          committedCapacityEnabled,
          committedCapacitySavingsUsd:
            result.committedCapacitySavingsUsd,
          workloads: workloads.map((workload) => ({
            provider: workload.provider,
            model: workload.model,
            requestsPerMonth: workload.requestsPerMonth,
            inputTokensPerRequest: workload.inputTokensPerRequest,
            outputTokensPerRequest: workload.outputTokensPerRequest,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create public report.");
      }

      const publicUrl = `${window.location.origin}/report/${data.reportId}`;

      setShareUrl(publicUrl);

      try {
        await navigator.clipboard.writeText(publicUrl);
        setShareStatus("Public report created! Link copied to clipboard.");
      } catch {
        setShareStatus("Public report created! Copy the link shown below.");
      }
    } catch (error) {
      setShareStatus(
        error instanceof Error
          ? error.message
          : "Unable to create public report."
      );
    } finally {
      setIsSharing(false);
    }
  }

  async function handleLeadSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setLeadStatus("");

    try {
      const leadResponse = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          companyName: companyName.trim() || undefined,
          monthlySavingsUsd: result.totalMonthlySavingsUsd,
          annualSavingsUsd: result.annualSavingsUsd,
          committedCapacityEnabled,
          committedCapacitySavingsUsd:
            result.committedCapacitySavingsUsd,
          workloads,
        }),
      });

      const leadData = await leadResponse.json();

      if (!leadResponse.ok) {
        throw new Error(leadData.error || "Unable to save your results.");
      }

      const emailResponse = await fetch("/api/leads/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          monthlySavingsUsd: result.totalMonthlySavingsUsd,
          annualSavingsUsd: result.annualSavingsUsd,
          committedCapacityEnabled,
          committedCapacitySavingsUsd:
            result.committedCapacitySavingsUsd,
          workloads: workloads.map((workload) => ({
            provider: workload.provider,
            model: workload.model,
          })),
        }),
      });

      const emailData = await emailResponse.json();

      if (!emailResponse.ok) {
        setLeadStatus(
          `Results saved successfully, but email could not be sent: ${
            emailData.error || "Please try again."
          }`
        );
      } else {
        setLeadStatus("Results saved and report emailed successfully!");
      }

      setEmail("");
      setCompanyName("");
    } catch (error) {
      setLeadStatus(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handlePriceAlertSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isAlertSubmitting || hasAlertSubscription) return;

    setIsAlertSubmitting(true);
    setAlertStatus("");

    try {
      const response = await fetch("/api/price-alerts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: alertEmail.trim(),
          workloads: workloads.map((workload) => ({
            provider: workload.provider,
            model: workload.model,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to subscribe to price alerts.");
      }

      setAlertStatus(
        data.message || "Your price alert subscription has been saved."
      );
      setHasAlertSubscription(true);
      setAlertEmail("");
    } catch (error) {
      setAlertStatus(
        error instanceof Error
          ? error.message
          : "Unable to subscribe. Please try again."
      );
    } finally {
      setIsAlertSubmitting(false);
    }
  }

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

        <h2 id="results-heading" className="mt-2 text-3xl font-bold">
          Your optimization results
        </h2>

        <p className="mt-2 text-slate-400">
          Estimated costs based on your submitted workloads and
          the available model pricing catalog.
        </p>
      </div>

      {/* Committed Capacity */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold">Committed Capacity</h3>
            <p className="mt-1 text-sm text-slate-400">
              Apply an assumed 20% discount to your remaining
              optimized API spending.
            </p>
            <p className="mt-2 text-xs text-amber-300">
              Estimated assumption, not a guaranteed provider discount.
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-3">
            <span className="text-sm font-medium">
              {committedCapacityEnabled ? "Enabled" : "Disabled"}
            </span>
            <input
              type="checkbox"
              checked={committedCapacityEnabled}
              onChange={(event) =>
                setCommittedCapacityEnabled(event.target.checked)
              }
              aria-label="Enable committed capacity discount"
              className="h-5 w-5 accent-cyan-400"
            />
          </label>
        </div>

        {committedCapacityEnabled && (
          <p className="mt-4 text-sm font-medium text-cyan-300">
            Estimated additional savings:{" "}
            {formatUsd(result.committedCapacitySavingsUsd)}/month
          </p>
        )}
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

      {/* Share report */}
      <div className="rounded-2xl border border-cyan-800/70 bg-slate-900 p-6">
        <h3 className="text-xl font-semibold">
          Share your optimization report
        </h3>
        <p className="mt-2 text-sm text-slate-400">
          Create a public link to your results. Your email and
          company name will not be included.
        </p>

        <button
          type="button"
          onClick={handleShareReport}
          disabled={isSharing}
          className="mt-5 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSharing ? "Creating Report..." : "Share Report"}
        </button>

        {shareStatus && (
          <p role="status" aria-live="polite" className="mt-3 text-sm text-cyan-300">
            {shareStatus}
          </p>
        )}

        {shareUrl && (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Public report URL"
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200"
            />
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(shareUrl).then(
                  () => setShareStatus("Link copied to clipboard!"),
                  () => setShareStatus("Please copy the link manually.")
                );
              }}
              className="rounded-lg border border-slate-700 px-5 py-3 text-sm font-medium hover:bg-slate-800"
            >
              Copy Link
            </button>
          </div>
        )}
      </div>

      {/* Savings status */}
      {isHighSavings && (
        <div className="rounded-xl border border-cyan-800 bg-cyan-950/30 p-5">
          <h3 className="font-semibold text-cyan-300">
            Significant savings opportunity
          </h3>
          <p className="mt-2 text-sm text-slate-300">
            Your estimated monthly savings exceed $1,000.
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
            Estimated monthly savings are below $50.
            Avoid forcing optimizations that may reduce quality
            without meaningful cost benefits.
          </p>

          <div className="mt-5 border-t border-slate-700 pt-5">
            <h4 className="font-semibold text-cyan-300">
              Get model price alerts
            </h4>
            <p className="mt-2 text-sm text-slate-400">
              Save your email and selected models for potential future
              price updates. Automated price notifications are not active yet.
            </p>

            <form
              onSubmit={handlePriceAlertSubmit}
              className="mt-4 flex flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="price-alert-email" className="sr-only">
                Email for price alerts
              </label>
              <input
                id="price-alert-email"
                type="email"
                required
                maxLength={254}
                value={alertEmail}
                onChange={(event) => setAlertEmail(event.target.value)}
                disabled={hasAlertSubscription}
                placeholder="Enter your email address"
                className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-500 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isAlertSubmitting || hasAlertSubscription}
                className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAlertSubmitting
                  ? "Subscribing..."
                  : hasAlertSubscription
                    ? "Subscribed"
                    : "Get Price Alerts"}
              </button>
            </form>

            {alertStatus && (
              <p
                role="status"
                aria-live="polite"
                className="mt-3 text-sm text-cyan-300"
              >
                {alertStatus}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Cost comparison */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h3 className="text-lg font-semibold">Monthly cost comparison</h3>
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
        <h3 className="text-lg font-semibold">Savings contribution</h3>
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
                  <span className="text-slate-300">{lever.label}</span>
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
          Lever contributions are estimates. Small differences may occur due to rounding.
        </p>
      </div>

      {/* Workload breakdown */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h3 className="text-lg font-semibold">Workload cost breakdown</h3>
        <div className="mt-5 space-y-4">
          {result.breakdown.map((line, index) => (
            <div
              key={line.workloadId}
              className="rounded-xl border border-slate-800 p-4"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <h4 className="font-medium">Workload {index + 1}</h4>
                <span className="text-sm font-semibold text-cyan-300">
                  {formatUsd(line.totalSavingsUsd)} saved/month
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Detail label="Current model" value={line.originalModel} />
                <Detail label="Optimized model" value={line.optimizedModel} />
                <Detail label="Current cost" value={formatUsd(line.baselineCostUsd)} />
                <Detail label="Optimized cost" value={formatUsd(line.optimizedCostUsd)} />
                <Detail label="Savings" value={`${line.savingsPercent}%`} />
                <Detail
                  label="Routing / Cache / Batch"
                  value={[
                    formatUsd(line.routingSavingsUsd),
                    formatUsd(line.cacheSavingsUsd),
                    formatUsd(line.batchSavingsUsd),
                  ].join(" / ")}
                />
                <Detail
                  label="Committed capacity savings"
                  value={formatUsd(line.committedCapacitySavingsUsd)}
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
            const recommendations = recommendationMap.get(workload.id) ?? [];

            return (
              <div key={workload.id}>
                <h4 className="mb-3 font-medium">Workload {index + 1}</h4>

                {recommendations.length === 0 ? (
                  <p className="rounded-lg bg-slate-950 p-4 text-sm text-slate-400">
                    No cheaper compatible alternatives found in the current catalog.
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

                        <div className="mt-3 rounded-lg bg-slate-950 p-3">
                          <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300">
                            Trade-off
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-slate-300">
                            {item.tradeoff}
                          </p>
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

      {/* Lead capture */}
      <div className="rounded-2xl border border-cyan-800/70 bg-slate-900 p-6">
        <h3 className="text-xl font-semibold">Save your optimization results</h3>
        <p className="mt-2 text-sm text-slate-400">
          Enter your email to save your results and workload summary for future reference.
        </p>

        <form onSubmit={handleLeadSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="lead-email"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Work email
            </label>
            <input
              id="lead-email"
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Only email id possible is goelhardik26@gmail.com (We are still working on domain rights)"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label
              htmlFor="lead-company"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Company name (optional)
            </label>
            <input
              id="lead-company"
              type="text"
              maxLength={120}
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              placeholder="Your company"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSubmitting ? "Saving & Sending..." : "Save & Email My Report"}
          </button>

          {leadStatus && (
            <p role="status" aria-live="polite" className="text-sm text-cyan-300">
              {leadStatus}
            </p>
          )}

          <p className="text-xs text-slate-500">
            Your email and company name are stored securely for this results request.
            They are not included in the public report.
          </p>
        </form>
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
          Results are estimates based on catalog pricing and modeled workload
          assumptions, not guaranteed production savings.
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
      <p className="mt-1 break-words text-sm text-slate-200">{value}</p>
    </div>
  );
}
