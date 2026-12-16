
"use client";

import { useState } from "react";
import type { WorkloadLine, Provider } from "@/types/workload";
import { parseUsageCsv } from "@/lib/import/openai-csv";

interface CsvImportProps {
  onImport: (workloads: WorkloadLine[]) => void;
}

const PROVIDERS: Provider[] = [
  "OpenAI",
  "Anthropic",
  "Google",
  "Mistral",
  "DeepSeek",
  "Groq",
  "Together",
];

export default function CsvImport({ onImport }: CsvImportProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<Provider | "auto">(
    "auto"
  );

  async function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    setMessage("");
    setError("");
    setWarnings([]);

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please upload a CSV file.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("File size must be less than 2 MB.");
      event.target.value = "";
      return;
    }

    try {
      setLoading(true);

      const csvText = await file.text();

      const result = parseUsageCsv(
        csvText,
        selectedProvider === "auto" ? undefined : selectedProvider
      );

      setWarnings(result.warnings);

      if (result.workloads.length === 0) {
        setError("No supported model usage was found in this CSV.");
        return;
      }

      onImport(result.workloads);

      setMessage(
        `${result.workloads.length} workload(s) imported successfully.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to import this CSV file."
      );
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-3">
        <h3 className="text-lg font-semibold text-gray-900">
          Import Usage CSV
        </h3>

        <p className="mt-1 text-sm text-gray-600">
          Upload a supported provider usage export to automatically create
          workloads.
        </p>
      </div>

      <div className="mb-4">
        <label
          htmlFor="csv-provider"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Select provider
        </label>

        <select
          id="csv-provider"
          value={selectedProvider}
          onChange={(event) =>
            setSelectedProvider(event.target.value as Provider | "auto")
          }
          disabled={loading}
          className="block w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed"
        >
          <option value="auto">Auto-detect provider</option>

          {PROVIDERS.map((provider) => (
            <option key={provider} value={provider}>
              {provider}
            </option>
          ))}
        </select>

        <p className="mt-1 text-xs text-gray-500">
          Select a provider manually if automatic detection does not identify
          it correctly.
        </p>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-gray-700">
          Provider usage CSV file
        </span>

        <input
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          disabled={loading}
          className="block w-full cursor-pointer rounded-lg border border-gray-300 p-2 text-sm text-gray-700 file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-medium file:text-blue-700 hover:file:bg-blue-100 disabled:cursor-not-allowed"
        />
      </label>

      <p className="mt-2 text-xs text-gray-500">
        Maximum file size: 2 MB. CSV files only.
      </p>

      {loading && (
        <p className="mt-3 text-sm text-blue-600">
          Processing CSV...
        </p>
      )}

      {message && (
        <p className="mt-3 text-sm font-medium text-green-700">
          {message}
        </p>
      )}

      {error && (
        <p className="mt-3 text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      {warnings.length > 0 && (
        <div className="mt-3 rounded-lg bg-yellow-50 p-3">
          <p className="text-sm font-medium text-yellow-800">
            Import warnings
          </p>

          <ul className="mt-1 list-disc pl-5 text-xs text-yellow-800">
            {warnings.map((warning, index) => (
              <li key={`${index}-${warning}`}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-3 text-xs text-gray-500">
        Imported workloads use default task and quality settings. Review
        and edit these values before calculating recommendations.
      </p>
    </section>
  );
}
