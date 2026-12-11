
import type { Provider } from "@/types/workload";

export type ModelTier = "flagship" | "mid" | "small";

export interface ModelPricing {
  id: string;
  name: string;
  provider: Provider;
  tier: ModelTier;

  // USD per 1 million tokens
  inputPricePerMillion: number;
  outputPricePerMillion: number;

  // Optional provider-specific pricing
  cachedInputPricePerMillion?: number;
  batchInputPricePerMillion?: number;
  batchOutputPricePerMillion?: number;

  // Some providers have time-dependent prices
  peakInputPricePerMillion?: number;
  peakOutputPricePerMillion?: number;
  peakCachedInputPricePerMillion?: number;

  sourceUrl: string;
  pricingNotes?: string;
}

export const MODEL_CATALOG: ModelPricing[] = [
  // OPENAI
  {
    id: "gpt-6-astra",
    name: "GPT-6 Astra",
    provider: "OpenAI",
    tier: "flagship",
    inputPricePerMillion: 10,
    outputPricePerMillion: 50,
    cachedInputPricePerMillion: 0.5,
    sourceUrl: "https://platform.openai.com/pricing/",
    pricingNotes: "Standard pricing, short context.",
  },
  {
    id: "gpt-6.1-sol",
    name: "GPT-6.1 Sol",
    provider: "OpenAI",
    tier: "mid",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.05,
    sourceUrl: "https://platform.openai.com/pricing/",
    pricingNotes: "Standard pricing, short context.",
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "OpenAI",
    tier: "small",
    inputPricePerMillion: 0.10,
    outputPricePerMillion: 0.50,
    cachedInputPricePerMillion: 0.005,
    sourceUrl: "https://platform.openai.com/pricing/",
    pricingNotes: "Standard pricing, short context.",
  },

  // ANTHROPIC
  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    provider: "Anthropic",
    tier: "flagship",
    inputPricePerMillion: 4,
    outputPricePerMillion: 20,
    cachedInputPricePerMillion: 0.2,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "Anthropic",
    tier: "mid",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.1,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "Anthropic",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.01,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    pricingNotes: "Prompts up to 100K tokens.",
  },

  // GOOGLE GEMINI
  {
    id: "gemini-3.1-pro-preview",
    name: "gemini-3.1-pro-preview",
    provider: "Google",
    tier: "flagship",
    inputPricePerMillion: 2,
    outputPricePerMillion: 12,
    cachedInputPricePerMillion: 0.125,
    batchInputPricePerMillion: 1,
    batchOutputPricePerMillion: 6,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    pricingNotes: "Prompts up to 200K tokens.",
  },
  {
    id: "gemini-3-flash-preview",
    name: "gemini-3-flash-preview",
    provider: "Google",
    tier: "mid",
    inputPricePerMillion: 0.50,
    outputPricePerMillion: 3,
    cachedInputPricePerMillion: 0.03,
    batchInputPricePerMillion: 0.25,
    batchOutputPricePerMillion: 1.50,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "gemini-3.1-flash-lite",
    provider: "Google",
    tier: "small",
    inputPricePerMillion: 0.25,
    outputPricePerMillion: 1.50,
    cachedInputPricePerMillion: 0.01,
    batchInputPricePerMillion: 0.125,
    batchOutputPricePerMillion: 0.75,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
  },

  // MISTRAL
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "Mistral",
    tier: "flagship",
    inputPricePerMillion: 0.7,
    outputPricePerMillion: 2.1,
    cachedInputPricePerMillion: 0.07,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
  },
  {
    id: "mistral-small-4",
    name: "Mistral Small 4",
    provider: "Mistral",
    tier: "mid",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.6,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
  },
  {
    id: "ministral-3-3b",
    name: "Ministral 3 3B",
    provider: "Mistral",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.1,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
  },

  // DEEPSEEK
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "DeepSeek",
    tier: "flagship",
    inputPricePerMillion: 0.66,
    outputPricePerMillion: 1.98,
    cachedInputPricePerMillion: 0.022,
    peakInputPricePerMillion: 1.32,
    peakOutputPricePerMillion: 3.96,
    peakCachedInputPricePerMillion: 0.044,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    pricingNotes: "Off-peak base rates. Peak rates vary by UTC schedule.",
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "DeepSeek",
    tier: "small",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.6,
    cachedInputPricePerMillion: 0.003,
    peakInputPricePerMillion: 0.3,
    peakOutputPricePerMillion: 1.2,
    peakCachedInputPricePerMillion: 0.006,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    pricingNotes: "Off-peak base rates. Peak rates vary by UTC schedule.",
  },

  // TOGETHER AI — HOSTED OPEN-WEIGHT MODELS
  {
    id: "glm-5-3",
    name: "GLM 5.3",
    provider: "Together",
    tier: "flagship",
    inputPricePerMillion: 1.26,
    outputPricePerMillion: 3.96,
    cachedInputPricePerMillion: 0.234,
    sourceUrl: "https://www.together.ai/pricing",
  },
  {
    id: "qwen-3-7-plus",
    name: "Qwen 3.7 Plus",
    provider: "Together",
    tier: "mid",
    inputPricePerMillion: 0.32,
    outputPricePerMillion: 1.28,
    sourceUrl: "https://www.together.ai/pricing",
  },
  {
    id: "qwen-3-5-9b",
    name: "Qwen 3.5 9B",
    provider: "Together",
    tier: "small",
    inputPricePerMillion: 0.17,
    outputPricePerMillion: 0.25,
    sourceUrl: "https://www.together.ai/pricing",
  },
];

export function getModelsByProvider(provider: Provider) {
  return MODEL_CATALOG.filter((model) => model.provider === provider);
}

export function getModelById(modelId: string) {
  return MODEL_CATALOG.find((model) => model.id === modelId);
}
