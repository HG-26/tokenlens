
"use client";

import { useState } from "react";
import type {
  Provider,
  TaskType,
  QualityRequirement,
  WorkloadLine,
} from "@/types/workload";
import type { ExtractedWorkload } from "@/schemas/ai-intake";

const providerOptions: Provider[] = [
  "OpenAI",
  "Anthropic",
  "Google",
  "Mistral",
  "DeepSeek",
  "Groq",
  "Together",
];

const taskOptions: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat" },
  { value: "classification_extraction", label: "Classification / Extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code_generation", label: "Code generation" },
  { value: "rag_qa", label: "RAG / Q&A" },
  { value: "agentic_multi_step", label: "Agentic / Multi-step" },
];

const qualityOptions: { value: QualityRequirement; label: string }[] = [
  { value: "must_stay_frontier", label: "Must stay frontier" },
  { value: "good_enough", label: "Good enough is fine" },
  { value: "cheapest_that_works", label: "Cheapest that works" },
];

const fieldLabels: Record<string, string> = {
  provider: "Provider",
  model: "Model",
  requestsPerMonth: "Requests per month",
  inputTokensPerRequest: "Input tokens per request",
  outputTokensPerRequest: "Output tokens per request",
  taskType: "Task type",
  qualityRequirement: "Quality requirement",
  repeatedPrefixPercent: "Repeated input prefix (%)",
  batchEligiblePercent: "Requests that can wait up to 24 hours (%)",
};

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400";

function FieldLabel({
  label,
  inferred,
  missing,
}: {
  label: string;
  inferred: boolean;
  missing: boolean;
}) {
  return (
    <div className="mb-1.5 flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-slate-200">{label}</span>
      {inferred && (
        <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-xs text-amber-300">
          AI inferred
        </span>
      )}
      {missing && (
        <span className="rounded-full bg-rose-400/10 px-2 py-0.5 text-xs text-rose-300">
          Needs your input
        </span>
      )}
    </div>
  );
}

function isComplete(workload: ExtractedWorkload): boolean {
  return Boolean(
    workload.provider &&
      workload.model?.trim() &&
      workload.requestsPerMonth !== null &&
      workload.inputTokensPerRequest !== null &&
      workload.outputTokensPerRequest !== null &&
      workload.taskType &&
      workload.qualityRequirement &&
      workload.repeatedPrefixPercent !== null &&
      workload.batchEligiblePercent !== null
  );
}

export default function AIWorkloadIntake({
  onAddToManualForm,
}: {
  onAddToManualForm: (workloads: WorkloadLine[]) => void;
}) {
  const [description, setDescription] = useState("");
  const [workloads, setWorkloads] = useState<ExtractedWorkload[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function extractWorkload() {
    setError("");
    setMessage("");
    setWorkloads([]);

    if (description.trim().length < 20) {
      setError("Please describe your workload in at least 20 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      const data: unknown = await response.json();

      if (!response.ok) {
        const errorMessage =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "AI extraction failed. Please use the manual form.";

        throw new Error(errorMessage);
      }

      if (
        typeof data !== "object" ||
        data === null ||
        !("workloads" in data) ||
        !Array.isArray(data.workloads)
      ) {
        throw new Error("The server returned an unexpected response.");
      }

      setWorkloads(data.workloads as ExtractedWorkload[]);

      if (data.workloads.length === 0) {
        setError(
          "We couldn't identify an LLM workload. Please try another description or use the manual form."
        );
      } else {
        setMessage(
          "Workload extracted. Review every field and complete anything marked as missing."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "AI is unavailable. Please use the manual form."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateWorkload(
    index: number,
    patch: Partial<ExtractedWorkload>
  ) {
    setWorkloads((current) =>
      current.map((workload, currentIndex) => {
        if (currentIndex !== index) return workload;

        const updated = { ...workload, ...patch };

        const changedFields = Object.keys(patch);
        updated.missingFields = updated.missingFields.filter(
          (field) => !changedFields.includes(field)
        );
        updated.inferredFields = updated.inferredFields.filter(
  (field) => !changedFields.includes(field)
);

        return updated;
      })
    );
  }

  function updateNumber(
    index: number,
    field:
      | "requestsPerMonth"
      | "inputTokensPerRequest"
      | "outputTokensPerRequest"
      | "repeatedPrefixPercent"
      | "batchEligiblePercent",
    value: string
  ) {
    const parsedValue = value.trim() === "" ? null : Number(value);

    if (
      parsedValue !== null &&
      (!Number.isFinite(parsedValue) ||
        (field === "repeatedPrefixPercent" ||
          field === "batchEligiblePercent"
          ? parsedValue < 0 || parsedValue > 100
          : parsedValue <= 0 ||
            !Number.isInteger(parsedValue)))
    ) {
      return;
    }

    updateWorkload(index, { [field]: parsedValue });
  }

  function addToManualForm() {
    if (workloads.length === 0 || !workloads.every(isComplete)) {
      setError(
        "Complete all required fields in every workload before adding them."
      );
      return;
    }

    const imported: WorkloadLine[] = workloads.map((workload) => ({
      id: crypto.randomUUID(),
      provider: workload.provider!,
      model: workload.model!.trim(),
      requestsPerMonth: workload.requestsPerMonth!,
      inputTokensPerRequest: workload.inputTokensPerRequest!,
      outputTokensPerRequest: workload.outputTokensPerRequest!,
      taskType: workload.taskType!,
      qualityRequirement: workload.qualityRequirement!,
      repeatedPrefixPercent: workload.repeatedPrefixPercent!,
      batchEligiblePercent: workload.batchEligiblePercent!,
    }));

    onAddToManualForm(imported);
    setMessage("Workload added to the manual form below.");
    setError("");
  }

  return (
    <section className="mb-8 rounded-2xl border border-cyan-400/20 bg-slate-950 p-5 shadow-xl sm:p-7">
      <div className="mb-5">
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">
            AI POWERED
          </span>
          <span className="text-xs text-slate-500">
            Optional — manual entry is always available
          </span>
        </div>

        <h2 className="text-xl font-semibold text-white sm:text-2xl">
          Describe your LLM workload
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Tell us which models you use, how much traffic you handle, and what
          your requests look like. We&apos;ll extract the details for you.
        </p>
      </div>

      <textarea
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={4000}
        rows={5}
        placeholder="Example: We use GPT-4o for customer support. We handle 50,000 requests per month, averaging 1,500 input tokens and 300 output tokens per request. Around 30% of our requests can wait until the next day..."
        className={`${inputClass} resize-y`}
      />

      <div className="mt-2 flex justify-between text-xs text-slate-500">
        <span>Don&apos;t include API keys or confidential information.</span>
        <span>{description.length}/4000</span>
      </div>

      <button
        type="button"
        onClick={extractWorkload}
        disabled={loading || description.trim().length < 20}
        className="mt-4 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Extracting workload..." : "Extract workload"}
      </button>

      {loading && (
        <p className="mt-3 text-sm text-cyan-300">
          Analysing your description. This may take a few seconds...
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200"
        >
          {error}
          <p className="mt-1 text-xs text-rose-200/70">
            Your manual workload form is still available below.
          </p>
        </div>
      )}

      {message && (
        <p role="status" className="mt-4 text-sm text-emerald-300">
          {message}
        </p>
      )}

      {workloads.length > 0 && (
        <div className="mt-7 space-y-5">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Review extracted workloads
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              AI-extracted values are editable. Confirm them before continuing.
            </p>
          </div>

          {workloads.map((workload, index) => {
            const inferred = workload.inferredFields;
            const missing = workload.missingFields;

            return (
              <div
                key={index}
                className="rounded-xl border border-slate-700 bg-slate-900/70 p-4 sm:p-5"
              >
                <h4 className="mb-4 font-semibold text-white">
                  Workload {index + 1}
                </h4>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel
                      label={fieldLabels.provider}
                      inferred={inferred.includes("provider")}
                      missing={missing.includes("provider")}
                    />
                    <select
                      value={workload.provider ?? ""}
                      onChange={(event) =>
                        updateWorkload(index, {
                          provider: event.target.value
                            ? (event.target.value as Provider)
                            : null,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="">Select provider</option>
                      {providerOptions.map((provider) => (
                        <option key={provider} value={provider}>
                          {provider}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <FieldLabel
                      label={fieldLabels.model}
                      inferred={inferred.includes("model")}
                      missing={missing.includes("model")}
                    />
                    <input
                      value={workload.model ?? ""}
                      onChange={(event) =>
                        updateWorkload(index, { model: event.target.value })
                      }
                      placeholder="Enter model name"
                      className={inputClass}
                    />
                  </div>

                  {(
                    [
                      ["requestsPerMonth", "Requests per month"],
                      ["inputTokensPerRequest", "Input tokens per request"],
                      ["outputTokensPerRequest", "Output tokens per request"],
                      ["repeatedPrefixPercent", "Repeated input prefix (%)"],
                      ["batchEligiblePercent", "Can wait up to 24 hours (%)"],
                    ] as const
                  ).map(([field, label]) => (
                    <div key={field}>
                      <FieldLabel
                        label={label}
                        inferred={inferred.includes(field)}
                        missing={missing.includes(field)}
                      />
                      <input
                        type="number"
                        min={0}
                        max={
                          field.endsWith("Percent") ? 100 : undefined
                        }
                        step={field.endsWith("Percent") ? 1 : 1}
                        value={workload[field] ?? ""}
                        onChange={(event) =>
                          updateNumber(index, field, event.target.value)
                        }
                        placeholder="Enter value"
                        className={inputClass}
                      />
                    </div>
                  ))}

                  <div>
                    <FieldLabel
                      label={fieldLabels.taskType}
                      inferred={inferred.includes("taskType")}
                      missing={missing.includes("taskType")}
                    />
                    <select
                      value={workload.taskType ?? ""}
                      onChange={(event) =>
                        updateWorkload(index, {
                          taskType: event.target.value
                            ? (event.target.value as TaskType)
                            : null,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="">Select task type</option>
                      {taskOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <FieldLabel
                      label={fieldLabels.qualityRequirement}
                      inferred={inferred.includes("qualityRequirement")}
                      missing={missing.includes("qualityRequirement")}
                    />
                    <select
                      value={workload.qualityRequirement ?? ""}
                      onChange={(event) =>
                        updateWorkload(index, {
                          qualityRequirement: event.target.value
                            ? (event.target.value as QualityRequirement)
                            : null,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="">Select quality requirement</option>
                      {qualityOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-500">
                  AI-inferred values are estimates. Please verify them before
                  calculating costs.
                </p>
              </div>
            );
          })}

          <button
            type="button"
            onClick={addToManualForm}
            disabled={!workloads.every(isComplete)}
            className="w-full rounded-lg bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            Add to manual form
          </button>

          {!workloads.every(isComplete) && (
            <p className="text-xs text-amber-300">
              Complete all fields marked &quot;Needs your input&quot; to enable
              this button.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
