
"use client";

import { useState } from "react";
import {
  getModelsByProvider,
} from "@/lib/pricing/model-catalog";
import type { Provider } from "@/types/workload";

const PROVIDERS: Provider[] = [
  "OpenAI",
  "Anthropic",
  "Google",
  "Mistral",
  "DeepSeek",
  "Groq",
  "Together",
];

interface CalculationResult {
  baselineMonthlyCostUsd: number;
  optimizedMonthlyCostUsd: number;
  totalMonthlySavingsUsd: number;
}

const formatUsd = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

export default function EmbedWidget() {
  const [provider, setProvider] = useState<Provider>("OpenAI");
  const [model, setModel] = useState("gpt-6-astra");

  const [requests, setRequests] = useState("100000");
  const [inputTokens, setInputTokens] = useState("1000");
  const [outputTokens, setOutputTokens] = useState("500");

  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CalculationResult | null>(null);

  const models = getModelsByProvider(provider);

  async function handleCalculate(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/embed/calculate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          provider,
          model,
          requestsPerMonth: Number(requests),
          inputTokensPerRequest: Number(inputTokens),
          outputTokensPerRequest: Number(outputTokens),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Calculation failed.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const isDark = theme === "dark";

  const inputClass = `w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500 ${
    isDark
      ? "border-slate-700 bg-slate-900 text-white"
      : "border-slate-300 bg-white text-slate-900"
  }`;

  const labelClass = `mb-1.5 block text-sm font-medium ${
    isDark ? "text-slate-300" : "text-slate-700"
  }`;

  return (
    <div
      className={`min-h-screen p-4 sm:p-8 ${
        isDark ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-900"
      }`}
    >
      <div
        className={`mx-auto max-w-xl overflow-hidden rounded-2xl border shadow-xl ${
          isDark
            ? "border-slate-800 bg-slate-900"
            : "border-slate-200 bg-white"
        }`}
      >
        <div className="flex items-center justify-between border-b border-inherit p-5">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-cyan-500">
              TOKENLENS
            </p>
            <h1 className="mt-1 text-xl font-bold">
              LLM Cost Calculator
            </h1>
          </div>

          <button
            type="button"
            onClick={() =>
              setTheme(isDark ? "light" : "dark")
            }
            className={`rounded-lg border px-3 py-2 text-sm ${
              isDark
                ? "border-slate-700 hover:bg-slate-800"
                : "border-slate-300 hover:bg-slate-100"
            }`}
          >
            {isDark ? "☀ Light" : "☾ Dark"}
          </button>
        </div>

        <form onSubmit={handleCalculate} className="space-y-5 p-5">
          <div>
            <label className={labelClass}>Provider</label>
            <select
              className={inputClass}
              value={provider}
              onChange={(event) => {
                const nextProvider = event.target.value as Provider;
                const nextModels = getModelsByProvider(nextProvider);

                setProvider(nextProvider);
                setModel(nextModels[0]?.id ?? "");
                setResult(null);
              }}
            >
              {PROVIDERS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Model</label>
            <select
              className={inputClass}
              value={model}
              onChange={(event) => {
                setModel(event.target.value);
                setResult(null);
              }}
            >
              {models.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Monthly requests
            </label>
            <input
              className={inputClass}
              type="number"
              min="1"
              step="1"
              required
              value={requests}
              onChange={(event) => setRequests(event.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Input tokens per request
            </label>
            <input
              className={inputClass}
              type="number"
              min="1"
              step="1"
              required
              value={inputTokens}
              onChange={(event) => setInputTokens(event.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Output tokens per request
            </label>
            <input
              className={inputClass}
              type="number"
              min="1"
              step="1"
              required
              value={outputTokens}
              onChange={(event) => setOutputTokens(event.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-cyan-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Calculating..." : "Calculate Cost"}
          </button>

          {error && (
            <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
              {error}
            </p>
          )}
        </form>

        {result && (
          <div className="space-y-3 border-t border-inherit p-5">
            <h2 className="font-semibold">Estimated Monthly Costs</h2>

            <div
              className={`rounded-xl p-4 ${
                isDark ? "bg-slate-800" : "bg-slate-100"
              }`}
            >
              <p className="text-sm text-slate-500">
                Current monthly cost
              </p>
              <p className="mt-1 text-2xl font-bold">
                {formatUsd(result.baselineMonthlyCostUsd)}
              </p>
            </div>

            <div
              className={`rounded-xl p-4 ${
                isDark ? "bg-slate-800" : "bg-slate-100"
              }`}
            >
              <p className="text-sm text-slate-500">
                Optimized monthly cost
              </p>
              <p className="mt-1 text-2xl font-bold">
                {formatUsd(result.optimizedMonthlyCostUsd)}
              </p>
            </div>

            <div className="rounded-xl bg-cyan-500/10 p-4">
              <p className="text-sm font-medium text-cyan-600">
                Estimated monthly savings
              </p>
              <p className="mt-1 text-2xl font-bold text-cyan-500">
                {formatUsd(result.totalMonthlySavingsUsd)}
              </p>
            </div>
          </div>
        )}

        <div
          className={`border-t border-inherit px-5 py-3 text-center text-xs ${
            isDark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          Powered by <span className="font-semibold">TokenLens</span>
        </div>
      </div>
    </div>
  );
}
