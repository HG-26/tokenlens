
"use client";

import { useState } from "react";
import AIWorkloadIntake from "@/components/workload/AIWorkloadIntake";
import WorkloadBuilder from "@/components/workload/WorkloadBuilder";
import ResultsDashboard from "@/components/results/ResultsDashboard";
import type { WorkloadLine } from "@/types/workload";

export default function Home() {
  const [importedWorkloads, setImportedWorkloads] = useState<
    WorkloadLine[]
  >([]);

  const [calculatedWorkloads, setCalculatedWorkloads] =
    useState<WorkloadLine[]>([]);

  function handleImport(workloads: WorkloadLine[]) {
    setImportedWorkloads((current) => [...current, ...workloads]);
  }

  function handleCalculate(workloads: WorkloadLine[]) {
    setCalculatedWorkloads(workloads);
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <p className="text-sm font-semibold tracking-widest text-cyan-400">
            TOKENLENS
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Understand and optimize your LLM costs
          </h1>

          <p className="mt-3 max-w-2xl text-slate-400">
            Describe your AI workload or enter the details manually.
            We&apos;ll help you understand where your API budget goes.
          </p>
        </header>

        <AIWorkloadIntake onAddToManualForm={handleImport} />

        <WorkloadBuilder
          importedWorkloads={importedWorkloads}
          onCalculate={handleCalculate}
        />

        {calculatedWorkloads.length > 0 && (
          <ResultsDashboard workloads={calculatedWorkloads} />
        )}
      </div>
    </main>
  );
}
