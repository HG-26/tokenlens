
import type { WorkloadLine, Provider } from "@/types/workload";
import { MODEL_CATALOG } from "@/lib/pricing/model-catalog";

export interface CsvImportResult {
  workloads: WorkloadLine[];
  warnings: string[];
  inferredFields: string[];
  periodDays: number;
}

type CsvRow = Record<string, string>;

interface CsvAliases {
  model: string[];
  requests: string[];
  inputTokens: string[];
  outputTokens: string[];
  startDate: string[];
  endDate: string[];
  date: string[];
  provider: string[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

const PROVIDER_ALIASES: Record<string, Provider> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  claude: "Anthropic",
  google: "Google",
  googleai: "Google",
  gemini: "Google",
  googleaistudio: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq",
  together: "Together",
  togetherai: "Together",
};

const COMMON_ALIASES: CsvAliases = {
  model: [
    "model",
    "model_name",
    "model_id",
    "model_slug",
    "model_identifier",
    "model_version",
  ],
  requests: [
    "num_model_requests",
    "requests",
    "request_count",
    "total_requests",
    "requests_count",
    "api_requests",
    "total_api_requests",
    "number_of_requests",
    "request_total",
    "invocations",
  ],
  inputTokens: [
    "input_tokens",
    "prompt_tokens",
    "total_input_tokens",
    "input_token_count",
    "prompt_token_count",
    "tokens_input",
    "input_tokens_total",
    "total_prompt_tokens",
  ],
  outputTokens: [
    "output_tokens",
    "completion_tokens",
    "total_output_tokens",
    "output_token_count",
    "completion_token_count",
    "tokens_output",
    "output_tokens_total",
    "total_completion_tokens",
  ],
  startDate: [
    "start_time_iso",
    "start_time",
    "period_start",
    "start_date",
    "date_start",
    "from",
    "interval_start",
  ],
  endDate: [
    "end_time_iso",
    "end_time",
    "period_end",
    "end_date",
    "date_end",
    "to",
    "interval_end",
  ],
  date: [
    "date",
    "timestamp",
    "day",
    "usage_date",
    "created_at",
    "period",
  ],
  provider: [
    "provider",
    "provider_name",
    "service",
    "platform",
    "vendor",
  ],
};

const PROVIDER_CSV_ALIASES: Partial<
  Record<Provider, Partial<CsvAliases>>
> = {
  OpenAI: {
    requests: [
      "num_model_requests",
      "num_requests",
      "requests",
      "request_count",
      "total_requests",
    ],
    inputTokens: [
      "input_tokens",
      "prompt_tokens",
      "cached_input_tokens",
      "total_input_tokens",
    ],
    outputTokens: [
      "output_tokens",
      "completion_tokens",
      "total_output_tokens",
    ],
  },
  Anthropic: {
    requests: [
      "requests",
      "request_count",
      "api_requests",
      "total_requests",
      "message_count",
    ],
    inputTokens: [
      "input_tokens",
      "uncached_input_tokens",
      "prompt_tokens",
      "total_input_tokens",
    ],
    outputTokens: [
      "output_tokens",
      "completion_tokens",
      "total_output_tokens",
    ],
  },
  Google: {
    requests: [
      "requests",
      "request_count",
      "total_requests",
      "api_requests",
      "request_count_total",
    ],
    inputTokens: [
      "input_tokens",
      "prompt_tokens",
      "input_token_count",
      "total_input_tokens",
    ],
    outputTokens: [
      "output_tokens",
      "candidates_tokens",
      "completion_tokens",
      "output_token_count",
      "total_output_tokens",
    ],
  },
  Mistral: {
    requests: [
      "requests",
      "request_count",
      "total_requests",
      "api_requests",
    ],
    inputTokens: [
      "input_tokens",
      "prompt_tokens",
      "total_input_tokens",
    ],
    outputTokens: [
      "output_tokens",
      "completion_tokens",
      "total_output_tokens",
    ],
  },
  DeepSeek: {
    requests: [
      "requests",
      "request_count",
      "total_requests",
      "api_requests",
    ],
    inputTokens: [
      "input_tokens",
      "prompt_tokens",
      "total_input_tokens",
    ],
    outputTokens: [
      "output_tokens",
      "completion_tokens",
      "total_output_tokens",
    ],
  },
  Groq: {
    requests: [
      "requests",
      "request_count",
      "total_requests",
      "api_requests",
    ],
    inputTokens: [
      "input_tokens",
      "prompt_tokens",
      "total_input_tokens",
    ],
    outputTokens: [
      "output_tokens",
      "completion_tokens",
      "total_output_tokens",
    ],
  },
  Together: {
    requests: [
      "requests",
      "request_count",
      "total_requests",
      "api_requests",
    ],
    inputTokens: [
      "input_tokens",
      "prompt_tokens",
      "total_input_tokens",
    ],
    outputTokens: [
      "output_tokens",
      "completion_tokens",
      "total_output_tokens",
    ],
  },
};

function normalize(value: string): string {
  return value
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function parseCsv(text: string): CsvRow[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (char === '"') {
      if (insideQuotes && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      row.push(cell.trim());
      cell = "";
    } else if (
      (char === "\n" || char === "\r") &&
      !insideQuotes
    ) {
      if (char === "\r" && text[i + 1] === "\n") {
        i++;
      }

      row.push(cell.trim());

      if (row.some((value) => value !== "")) {
        rows.push(row);
      }

      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  if (insideQuotes) {
    throw new Error("CSV contains an unterminated quoted value.");
  }

  row.push(cell.trim());

  if (row.some((value) => value !== "")) {
    rows.push(row);
  }

  if (rows.length < 2) {
    throw new Error("CSV contains no usage records.");
  }

  const headers = rows[0].map(normalize);

  if (headers.some((header) => !header)) {
    throw new Error("CSV contains an empty column header.");
  }

  if (new Set(headers).size !== headers.length) {
    throw new Error("CSV contains duplicate column headers.");
  }

  return rows.slice(1).map((values) =>
    Object.fromEntries(
      headers.map((header, index) => [
        header,
        values[index] ?? "",
      ])
    )
  );
}

function getValue(
  row: CsvRow,
  aliases: string[]
): string {
  for (const alias of aliases) {
    const value = row[normalize(alias)];

    if (value?.trim()) {
      return value.trim();
    }
  }

  return "";
}

function parseNumber(value: string): number | null {
  if (!value.trim()) return null;

  const number = Number(value.replace(/,/g, ""));

  if (!Number.isFinite(number) || number < 0) {
    return null;
  }

  return number;
}

function findProvider(value: string): Provider | null {
  return PROVIDER_ALIASES[normalize(value)] ?? null;
}

function getAliases(
  provider: Provider | undefined
): CsvAliases {
  const providerAliases = provider
    ? PROVIDER_CSV_ALIASES[provider]
    : undefined;

  return {
    model: [
      ...(providerAliases?.model ?? []),
      ...COMMON_ALIASES.model,
    ],
    requests: [
      ...(providerAliases?.requests ?? []),
      ...COMMON_ALIASES.requests,
    ],
    inputTokens: [
      ...(providerAliases?.inputTokens ?? []),
      ...COMMON_ALIASES.inputTokens,
    ],
    outputTokens: [
      ...(providerAliases?.outputTokens ?? []),
      ...COMMON_ALIASES.outputTokens,
    ],
    startDate: COMMON_ALIASES.startDate,
    endDate: COMMON_ALIASES.endDate,
    date: COMMON_ALIASES.date,
    provider: COMMON_ALIASES.provider,
  };
}

function findCatalogModel(
  csvModel: string,
  provider?: Provider | null
) {
  const normalized = normalize(csvModel);

  return MODEL_CATALOG
    .filter((model) =>
      provider ? model.provider === provider : true
    )
    .sort(
      (a, b) =>
        normalize(b.id).length - normalize(a.id).length
    )
    .find((model) => {
      const id = normalize(model.id);
      const name = normalize(model.name);

      if (normalized === id || normalized === name) {
        return true;
      }

      // Accept dated model versions such as:
      // gpt-4.1-mini-2025-04-14
      // but do not accept arbitrary model-name prefixes.
      if (normalized.startsWith(id)) {
        const suffix = normalized.slice(id.length);

        return /^20\d{6}$/.test(suffix);
      }

      return false;
    });
}

function detectProvider(
  csvModel: string,
  explicitProvider: string
): Provider | null {
  const declaredProvider = findProvider(explicitProvider);

  if (declaredProvider) {
    return declaredProvider;
  }

  const catalogMatch = findCatalogModel(csvModel);

  if (catalogMatch) {
    return catalogMatch.provider;
  }

  const model = normalize(csvModel);

  if (
    model.startsWith("gpt") ||
    model.startsWith("o1") ||
    model.startsWith("o3") ||
    model.startsWith("o4")
  ) {
    return "OpenAI";
  }

  if (model.startsWith("claude")) return "Anthropic";
  if (model.startsWith("gemini")) return "Google";

  if (
    model.startsWith("mistral") ||
    model.startsWith("codestral") ||
    model.startsWith("ministral")
  ) {
    return "Mistral";
  }

  if (model.startsWith("deepseek")) return "DeepSeek";

  // These models may be hosted by multiple providers.
  if (
    model.startsWith("llama") ||
    model.startsWith("mixtral") ||
    model.startsWith("qwen")
  ) {
    return null;
  }

  return null;
}

function getRowDateRange(
  row: CsvRow,
  aliases: CsvAliases
): { start: number; end: number } | null {
  const startValue = getValue(row, aliases.startDate);
  const endValue = getValue(row, aliases.endDate);
  const dateValue = getValue(row, aliases.date);

  const start = Date.parse(startValue || dateValue);
  const end = Date.parse(endValue || dateValue);

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return null;
  }

  // A date-only usage record represents one calendar day.
  const normalizedEnd = endValue
    ? end
    : end + DAY_MS;

  if (normalizedEnd <= start) {
    return null;
  }

  return {
    start,
    end: normalizedEnd,
  };
}

function getDatePeriod(
  rows: CsvRow[],
  aliases: CsvAliases
): number {
  let earliestStart = Infinity;
  let latestEnd = -Infinity;

  for (const row of rows) {
    const range = getRowDateRange(row, aliases);

    if (!range) continue;

    earliestStart = Math.min(earliestStart, range.start);
    latestEnd = Math.max(latestEnd, range.end);
  }

  if (
    !Number.isFinite(earliestStart) ||
    !Number.isFinite(latestEnd) ||
    latestEnd <= earliestStart
  ) {
    throw new Error(
      "Could not determine the CSV reporting period. Valid date columns are required."
    );
  }

  const periodDays = Math.max(
    1,
    (latestEnd - earliestStart) / DAY_MS
  );

  return Number(periodDays.toFixed(2));
}

export function parseUsageCsv(
  csvText: string,
  selectedProvider?: Provider
): CsvImportResult {
  const rows = parseCsv(csvText);

  const headers = Object.keys(rows[0]);
  const aliases = getAliases(selectedProvider);

  const hasColumn = (columnAliases: string[]) =>
    columnAliases.some((alias) =>
      headers.includes(normalize(alias))
    );

  const requiredGroups = [
    ["model", aliases.model],
    ["request count", aliases.requests],
    ["input tokens", aliases.inputTokens],
    ["output tokens", aliases.outputTokens],
  ] as const;

  const missing = requiredGroups
    .filter(([, columnAliases]) => !hasColumn(columnAliases))
    .map(([name]) => name);

  if (missing.length > 0) {
    const formatName = selectedProvider ?? "CSV";

    throw new Error(
      `Unsupported ${formatName} CSV format. Missing columns: ${missing.join(", ")}.`
    );
  }

  // Validate date columns before attempting model matching.
  // This ensures missing reporting-period information gets
  // a clear and relevant error.
  const hasStartAndEnd =
    hasColumn(aliases.startDate) &&
    hasColumn(aliases.endDate);

  const hasSingleDate = hasColumn(aliases.date);

  if (!hasStartAndEnd && !hasSingleDate) {
    throw new Error(
      "Could not determine the CSV reporting period. Valid date columns are required."
    );
  }

  const grouped = new Map<
    string,
    {
      modelId: string;
      provider: Provider;
      requests: number;
      inputTokens: number;
      outputTokens: number;
    }
  >();

  const warnings: string[] = [];
  const validUsageRows: CsvRow[] = [];

  for (const row of rows) {
    const csvModel = getValue(row, aliases.model);

    // Completely blank usage rows are ignored.
    if (!csvModel) continue;

    const explicitProvider = getValue(
      row,
      aliases.provider
    );

    const provider =
      selectedProvider ??
      detectProvider(csvModel, explicitProvider);

    if (!provider) {
      warnings.push(
        `Could not identify provider for model "${csvModel}". Select a provider manually.`
      );
      continue;
    }

    const requests = parseNumber(
      getValue(row, aliases.requests)
    );

    const inputTokens = parseNumber(
      getValue(row, aliases.inputTokens)
    );

    const outputTokens = parseNumber(
      getValue(row, aliases.outputTokens)
    );

    if (
      requests === null ||
      inputTokens === null ||
      outputTokens === null ||
      requests <= 0
    ) {
      warnings.push(
        `Skipped invalid usage row for ${csvModel}.`
      );
      continue;
    }

    const model = findCatalogModel(csvModel, provider);

    if (!model) {
      warnings.push(
        `Model "${csvModel}" is not mapped to a ${provider} model in TokenLens catalog.`
      );
      continue;
    }

    const dateRange = getRowDateRange(row, aliases);

    if (!dateRange) {
      warnings.push(
        `Skipped usage row for ${csvModel} because its date information is missing or invalid.`
      );
      continue;
    }

    // Only valid usage rows contribute to the reporting period.
    validUsageRows.push(row);

    const existing = grouped.get(model.id);

    if (existing) {
      existing.requests += requests;
      existing.inputTokens += inputTokens;
      existing.outputTokens += outputTokens;
    } else {
      grouped.set(model.id, {
        modelId: model.id,
        provider,
        requests,
        inputTokens,
        outputTokens,
      });
    }
  }

  if (grouped.size === 0) {
    throw new Error(
      selectedProvider === "OpenAI"
        ? "No supported OpenAI model usage records were found."
        : selectedProvider
          ? `No supported ${selectedProvider} model usage records were found.`
          : "No supported model usage records were found."
    );
  }

  const periodDays = getDatePeriod(
    validUsageRows,
    aliases
  );

  const workloads: WorkloadLine[] = [];

  for (const item of grouped.values()) {
    workloads.push({
      id: crypto.randomUUID(),
      provider: item.provider,
      model: item.modelId,

      requestsPerMonth: Math.max(
        1,
        Math.round((item.requests / periodDays) * 30)
      ),

      inputTokensPerRequest: Math.round(
        item.inputTokens / item.requests
      ),

      outputTokensPerRequest: Math.round(
        item.outputTokens / item.requests
      ),

      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixPercent: 0,
      batchEligiblePercent: 0,
    });
  }

  return {
    workloads,
    warnings,
    periodDays,

    inferredFields: [
      "Monthly requests (estimated from reporting period)",
      "Task type (default: Chat)",
      "Quality requirement (default: Good enough)",
      "Repeated prefix percentage (default: 0%)",
      "Batch eligible percentage (default: 0%)",
    ],
  };
}

export function parseOpenAIUsageCsv(
  csvText: string
): CsvImportResult {
  return parseUsageCsv(csvText, "OpenAI");
}
