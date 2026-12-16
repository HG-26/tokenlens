"use client";

import { useEffect, useRef, useState } from "react";
import type {
  Provider,
  TaskType,
  QualityRequirement,
  WorkloadLine,
} from "@/types/workload";
import { workloadFormSchema } from "@/schemas/workload";
import { getModelsByProvider } from "@/lib/pricing/model-catalog";
import CsvImport from "@/components/CsvImport";

const STORAGE_KEY = "tokenlens-workloads";

const providers: Provider[] = [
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
  {
    value: "classification_extraction",
    label: "Classification / Extraction",
  },
  { value: "summarisation", label: "Summarisation" },
  { value: "code_generation", label: "Code generation" },
  { value: "rag_qa", label: "RAG / Q&A" },
  {
    value: "agentic_multi_step",
    label: "Agentic / Multi-step",
  },
];

const qualityOptions: {
  value: QualityRequirement;
  label: string;
}[] = [
  { value: "must_stay_frontier", label: "Must stay frontier" },
  { value: "good_enough", label: "Good enough is fine" },
  {
    value: "cheapest_that_works",
    label: "Cheapest that works",
  },
];

function createWorkload(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    provider: "OpenAI",
    model: "",
    requestsPerMonth: 10000,
    inputTokensPerRequest: 1000,
    outputTokensPerRequest: 500,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixPercent: 0,
    batchEligiblePercent: 0,
  };
}

export default function WorkloadBuilder({
  importedWorkloads = [],
  onCalculate,
}: {
  importedWorkloads?: WorkloadLine[];
  onCalculate: (workloads: WorkloadLine[]) => void;
}) {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>([
    {
      id: "initial-workload",
      provider: "OpenAI",
      model: "",
      requestsPerMonth: 10000,
      inputTokensPerRequest: 1000,
      outputTokensPerRequest: 500,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixPercent: 0,
      batchEligiblePercent: 0,
    },
  ]);

  const importedIds = useRef(new Set<string>());
  const [hydrated, setHydrated] = useState(false);
  const [message, setMessage] = useState("");

  // Restore saved workloads after component mounts.
  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;

      try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          const result = workloadFormSchema.safeParse(parsed);

          if (result.success) {
            setWorkloads(result.data.workloads);
          }
        }
      } catch {
        console.error("Could not restore saved workloads");
      }

      setHydrated(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Persist workloads after restoration.
  useEffect(() => {
    if (!hydrated) return;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ workloads })
    );
  }, [workloads, hydrated]);

  // Import AI-extracted workloads once.
  useEffect(() => {
    if (!hydrated || importedWorkloads.length === 0) return;

    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;

      const newWorkloads = importedWorkloads.filter(
        (workload) => !importedIds.current.has(workload.id)
      );

      if (newWorkloads.length === 0) return;

      newWorkloads.forEach((workload) => {
        importedIds.current.add(workload.id);
      });

      setWorkloads((current) => [...current, ...newWorkloads]);

      setMessage(
        `${newWorkloads.length} AI workload(s) added successfully.`
      );
    });

    return () => {
      cancelled = true;
    };
  }, [hydrated, importedWorkloads]);

  // Import CSV workloads into the existing form.
  function handleCsvImport(newWorkloads: WorkloadLine[]) {
    if (newWorkloads.length === 0) {
      setMessage("No workloads were found in the CSV.");
      return;
    }

    const workloadsWithUniqueIds = newWorkloads.map((workload) => ({
      ...workload,
      id: crypto.randomUUID(),
    }));

    setWorkloads((current) => [
      ...current,
      ...workloadsWithUniqueIds,
    ]);

    setMessage(
      `${workloadsWithUniqueIds.length} CSV workload(s) added successfully. Review the imported values before calculating.`
    );
  }

  function updateWorkload(
    id: string,
    field: keyof WorkloadLine,
    value: string | number
  ) {
    setWorkloads((current) =>
      current.map((workload) =>
        workload.id === id
          ? { ...workload, [field]: value }
          : workload
      )
    );

    setMessage("");
  }

  function updateProvider(id: string, provider: Provider) {
    setWorkloads((current) =>
      current.map((workload) =>
        workload.id === id
          ? {
              ...workload,
              provider,
              model: "",
            }
          : workload
      )
    );

    setMessage("");
  }

  function addWorkload() {
    setWorkloads((current) => [
      ...current,
      createWorkload(),
    ]);

    setMessage("");
  }

  function removeWorkload(id: string) {
    setWorkloads((current) =>
      current.filter((workload) => workload.id !== id)
    );

    setMessage("");
  }

  function saveWorkload() {
    if (workloads.some((workload) => !workload.model.trim())) {
      setMessage("Please select a model for every workload.");
      return;
    }

    const result = workloadFormSchema.safeParse({
      workloads,
    });

    if (!result.success) {
      setMessage(
        result.error.issues[0]?.message ??
          "Please check your workload details."
      );
      return;
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(result.data)
    );

    setMessage("Workload saved successfully!");
  }

  // Validate and send workloads to the results dashboard.
  function calculateResults() {
    if (workloads.length === 0) {
      setMessage("Please add at least one workload.");
      return;
    }

    if (workloads.some((workload) => !workload.model.trim())) {
      setMessage("Please select a model for every workload.");
      return;
    }

    const result = workloadFormSchema.safeParse({
      workloads,
    });

    if (!result.success) {
      setMessage(
        result.error.issues[0]?.message ??
          "Please check your workload details."
      );
      return;
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(result.data)
    );

    setMessage("");
    onCalculate(result.data.workloads);
  }

  return (
    <section className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="text-sm font-semibold text-cyan-400">
            TOKENLENS / WORKLOAD ANALYSER
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Understand your LLM spending.
          </h1>

          <p className="mt-3 text-slate-400">
            Add your AI workloads to discover where you
            could reduce API costs.
          </p>
        </div>

        {/* CSV Usage Import */}
        <div className="mb-8">
          <CsvImport onImport={handleCsvImport} />
        </div>

        <div className="space-y-6">
          {workloads.map((workload, index) => (
            <section
              key={workload.id}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-semibold">
                  Workload {index + 1}
                </h2>

                {workloads.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeWorkload(workload.id)}
                    className="text-sm text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Provider">
                  <select
                    value={workload.provider}
                    onChange={(e) =>
                      updateProvider(
                        workload.id,
                        e.target.value as Provider
                      )
                    }
                    className={inputClass}
                  >
                    {providers.map((provider) => (
                      <option key={provider} value={provider}>
                        {provider}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Current model">
                  <select
                    value={workload.model}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "model",
                        e.target.value
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">Select a model</option>

                    {getModelsByProvider(workload.provider).map(
                      (model) => (
                        <option key={model.id} value={model.id}>
                          {model.name}
                        </option>
                      )
                    )}
                  </select>
                </Field>

                <NumberField
                  label="Requests per month"
                  value={workload.requestsPerMonth}
                  onChange={(value) =>
                    updateWorkload(
                      workload.id,
                      "requestsPerMonth",
                      value
                    )
                  }
                />

                <NumberField
                  label="Input tokens per request"
                  value={workload.inputTokensPerRequest}
                  onChange={(value) =>
                    updateWorkload(
                      workload.id,
                      "inputTokensPerRequest",
                      value
                    )
                  }
                />

                <NumberField
                  label="Output tokens per request"
                  value={workload.outputTokensPerRequest}
                  onChange={(value) =>
                    updateWorkload(
                      workload.id,
                      "outputTokensPerRequest",
                      value
                    )
                  }
                />

                <Field label="Task type">
                  <select
                    value={workload.taskType}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "taskType",
                        e.target.value
                      )
                    }
                    className={inputClass}
                  >
                    {taskOptions.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Quality requirement">
                  <select
                    value={workload.qualityRequirement}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "qualityRequirement",
                        e.target.value
                      )
                    }
                    className={inputClass}
                  >
                    {qualityOptions.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>

                <NumberField
                  label="Repeated input prefix (%)"
                  value={workload.repeatedPrefixPercent}
                  onChange={(value) =>
                    updateWorkload(
                      workload.id,
                      "repeatedPrefixPercent",
                      value
                    )
                  }
                  max={100}
                />

                <NumberField
                  label="Requests that can wait 24 hours (%)"
                  value={workload.batchEligiblePercent}
                  onChange={(value) =>
                    updateWorkload(
                      workload.id,
                      "batchEligiblePercent",
                      value
                    )
                  }
                  max={100}
                />
              </div>
            </section>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={addWorkload}
            className="rounded-xl border border-slate-700 px-5 py-3 font-medium hover:bg-slate-800"
          >
            + Add another workload
          </button>

          <button
            type="button"
            onClick={saveWorkload}
            className="rounded-xl border border-slate-700 px-5 py-3 font-medium hover:bg-slate-800"
          >
            Save workload
          </button>

          <button
            type="button"
            onClick={calculateResults}
            className="rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Calculate Results →
          </button>
        </div>

        {message && (
          <p
            role="status"
            className="mt-4 text-sm text-cyan-300"
          >
            {message}
          </p>
        )}

        <p className="mt-5 text-xs text-slate-500">
          Your workload inputs are currently saved in this
          browser only. No account is required.
        </p>
      </div>
    </section>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm text-slate-300">{label}</span>
      {children}
    </label>
  );
}

function NumberField({
  label,
  value,
  onChange,
  max,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
}) {
  return (
    <Field label={label}>
      <input
        type="number"
        min={0}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={inputClass}
      />
    </Field>
  );
}