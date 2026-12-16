
import { describe, expect, it } from "vitest";
import {
  parseOpenAIUsageCsv,
  parseUsageCsv,
} from "./openai-csv";
import type { Provider } from "@/types/workload";

const createCsv = (
  model: string,
  extraColumns = "",
  extraValues = ""
) => `start_time_iso,end_time_iso,num_model_requests,model,input_tokens,output_tokens${extraColumns}
2026-12-10T00:00:00Z,2026-12-11T00:00:00Z,10,"${model}",1200,300${extraValues}`;

const providerCases: { provider: Provider; model: string }[] = [
  { provider: "OpenAI", model: "gpt-4.1-mini" },
  { provider: "Anthropic", model: "claude-sonnet-5-5" },
  { provider: "Google", model: "gemini-3.8-flash" },
  { provider: "Mistral", model: "mistral-large-4" },
  { provider: "DeepSeek", model: "deepseek-v4-pro" },
  { provider: "Groq", model: "openai/gpt-oss-120b" },
  { provider: "Together", model: "glm-5.3" },
];

const validOpenAICsv = `start_time_iso,end_time_iso,num_model_requests,model,input_tokens,output_tokens
2026-12-10T00:00:00Z,2026-12-11T00:00:00Z,,,, 
2026-12-11T00:00:00Z,2026-12-12T00:00:00Z,5,gpt-4.1-mini-2025-04-14,1000,200
2026-12-12T00:00:00Z,2026-12-13T00:00:00Z,3,gpt-4.1-mini-2025-04-14,600,100`;

describe("Universal CSV import", () => {
  it.each(providerCases)(
    "imports $provider usage CSV",
    ({ provider, model }) => {
      const result = parseUsageCsv(createCsv(model), provider);

      expect(result.workloads).toHaveLength(1);
      expect(result.workloads[0].provider).toBe(provider);
      expect(result.workloads[0].model).toBe(model);
      expect(result.warnings).toHaveLength(0);
    }
  );

  it.each(providerCases)(
    "auto-detects the $provider provider",
    ({ provider, model }) => {
      const result = parseUsageCsv(createCsv(model));

      expect(result.workloads).toHaveLength(1);
      expect(result.workloads[0].provider).toBe(provider);
    }
  );

  it("aggregates usage rows for the same model", () => {
    const result = parseOpenAIUsageCsv(validOpenAICsv);

    expect(result.workloads).toHaveLength(1);

    const workload = result.workloads[0];

    expect(workload.provider).toBe("OpenAI");
    expect(workload.model).toBe("gpt-4.1-mini");
    expect(workload.requestsPerMonth).toBe(120);
    expect(workload.inputTokensPerRequest).toBe(200);
    expect(workload.outputTokensPerRequest).toBe(38);
  });

  it("ignores blank usage rows", () => {
    const result = parseOpenAIUsageCsv(validOpenAICsv);

    expect(result.workloads).toHaveLength(1);
    expect(result.warnings).toHaveLength(0);
  });

  it("rejects CSV with missing required columns", () => {
    const csv = `model,input_tokens,output_tokens
gpt-4.1-mini,1000,200`;

    expect(() => parseOpenAIUsageCsv(csv)).toThrow(
      "Unsupported OpenAI CSV format"
    );
  });

  it("rejects CSV without supported models", () => {
    const csv = `start_time_iso,end_time_iso,num_model_requests,model,input_tokens,output_tokens
2026-12-10T00:00:00Z,2026-12-11T00:00:00Z,5,unknown-model,1000,200`;

    expect(() => parseOpenAIUsageCsv(csv)).toThrow(
      "No supported OpenAI model usage records"
    );
  });

  it("marks inferred workload fields", () => {
    const result = parseOpenAIUsageCsv(validOpenAICsv);

    expect(result.inferredFields).toContain(
      "Monthly requests (estimated from reporting period)"
    );

    expect(result.inferredFields).toContain(
      "Task type (default: Chat)"
    );
  });

  it("uses the manually selected provider", () => {
    const result = parseUsageCsv(
      createCsv("glm-5.3"),
      "Together"
    );

    expect(result.workloads[0].provider).toBe("Together");
  });

  it("handles quoted model names and commas in unrelated fields", () => {
    const csv = `start_time_iso,end_time_iso,num_model_requests,model,input_tokens,output_tokens,note
2026-12-10,2026-12-11,10,"gpt-4.1-mini",1200,300,"usage, production environment"`;

    const result = parseUsageCsv(csv, "OpenAI");

    expect(result.workloads).toHaveLength(1);
    expect(result.workloads[0].model).toBe("gpt-4.1-mini");
  });

  it("supports escaped quotes inside CSV values", () => {
    const csv = `start_time_iso,end_time_iso,num_model_requests,model,input_tokens,output_tokens,note
2026-12-10,2026-12-11,10,"gpt-4.1-mini",1200,300,"team ""alpha"""`;

    const result = parseUsageCsv(csv, "OpenAI");

    expect(result.workloads).toHaveLength(1);
  });

  it("skips rows with negative token counts", () => {
    const csv = `start_time_iso,end_time_iso,num_model_requests,model,input_tokens,output_tokens
2026-12-10,2026-12-11,10,gpt-4.1-mini,-100,300
2026-12-10,2026-12-11,10,gpt-4.1-mini,1200,300`;

    const result = parseUsageCsv(csv, "OpenAI");

    expect(result.workloads).toHaveLength(1);
    expect(result.warnings).toHaveLength(1);
    expect(result.workloads[0].inputTokensPerRequest).toBe(120);
  });

  it("skips rows with zero requests", () => {
    const csv = `start_time_iso,end_time_iso,num_model_requests,model,input_tokens,output_tokens
2026-12-10,2026-12-11,0,gpt-4.1-mini,1200,300`;

    expect(() => parseUsageCsv(csv, "OpenAI")).toThrow(
      "No supported OpenAI model usage records"
    );
  });

  it("warns when a model is not present in the catalog", () => {
    const csv = createCsv("unknown-model");

    expect(() => parseUsageCsv(csv, "OpenAI")).toThrow(
      "No supported OpenAI model usage records"
    );
  });

  it("rejects Llama models that are not present in the catalog", () => {
    const csv = createCsv("llama-3");

    expect(() => parseUsageCsv(csv)).toThrow(
      "No supported model usage records"
    );

    expect(() => parseUsageCsv(csv, "Groq")).toThrow(
      "No supported Groq model usage records"
    );
  });

  it("supports manual provider selection for ambiguous Qwen models", () => {
    const csv = createCsv("qwen3.8-flash");

    const result = parseUsageCsv(csv, "Together");

    expect(result.workloads[0].provider).toBe("Together");
  });

  it("calculates reporting period only from valid usage rows", () => {
    const csv = `start_time_iso,end_time_iso,num_model_requests,model,input_tokens,output_tokens
2026-12-01,2026-12-02,,,,
2026-12-05,2026-12-06,10,gpt-4.1-mini,1000,200
2026-12-10,2026-12-11,10,gpt-4.1-mini,1000,200
2026-12-15,2026-12-16,,,,`;

    const result = parseUsageCsv(csv, "OpenAI");

    expect(result.workloads).toHaveLength(1);
    expect(result.periodDays).toBe(6);
  });

  it("rejects CSV without date information", () => {
    const csv = `num_model_requests,model,input_tokens,output_tokens
10,gpt-4.1-mini,1200,300`;

    expect(() => parseUsageCsv(csv, "OpenAI")).toThrow(
      "reporting period"
    );
  });

  it("rejects CSV containing only headers", () => {
    const csv = `model,num_model_requests,input_tokens,output_tokens`;

    expect(() => parseUsageCsv(csv, "OpenAI")).toThrow(
      "no usage records"
    );
  });
});
