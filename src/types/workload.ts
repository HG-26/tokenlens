
export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google"
  | "Mistral"
  | "DeepSeek"
  | "Groq"
  | "Together";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic_multi_step";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export interface WorkloadLine {
  id: string;
  provider: Provider;
  model: string;
  requestsPerMonth: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPercent: number;
  batchEligiblePercent: number;
}

export interface WorkloadFormData {
  workloads: WorkloadLine[];
}
