
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { getClientIp } from "@/lib/security/client-ip";

const MAX_BODY_SIZE = 16 * 1024; // 16 KB

async function readJsonBody(request: Request): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_SIZE) {
    throw new Error("BODY_TOO_LARGE");
  }

  if (!request.body) {
    throw new Error("INVALID_JSON");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalSize = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalSize += value.byteLength;

      if (totalSize > MAX_BODY_SIZE) {
        await reader.cancel();
        throw new Error("BODY_TOO_LARGE");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalSize);
  let offset = 0;

  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return JSON.parse(new TextDecoder().decode(combined));
  } catch {
    throw new Error("INVALID_JSON");
  }
}

const reportSchema = z.object({
  baselineMonthlyCostUsd: z.number().finite().min(0),
  optimizedMonthlyCostUsd: z.number().finite().min(0),
  monthlySavingsUsd: z.number().finite().min(0),
  annualSavingsUsd: z.number().finite().min(0),

  committedCapacityEnabled: z.boolean().default(false),
  committedCapacitySavingsUsd: z.number().finite().min(0).default(0),

  workloads: z.array(
    z.object({
      provider: z.string().max(50),
      model: z.string().max(120),
      requestsPerMonth: z.number().finite().min(0),
      inputTokensPerRequest: z.number().finite().min(0),
      outputTokensPerRequest: z.number().finite().min(0),
    }).strict()
  ).min(1).max(10),
}).strict();

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const reportLimiter =
  redisUrl && redisToken
    ? new Ratelimit({
        redis: new Redis({ url: redisUrl, token: redisToken }),
        limiter: Ratelimit.slidingWindow(5, "1 h"),
        prefix: "tokenlens:reports:ip",
      })
    : null;

export async function POST(request: NextRequest) {
  try {
    if (!reportLimiter) {
      return NextResponse.json(
        { error: "Report service protection is not configured." },
        { status: 503 }
      );
    }

    const ip = getClientIp(request);

    if (!ip || ip === "unknown") {
      return NextResponse.json(
        { error: "Unable to identify request source." },
        { status: 503 }
      );
    }

    let success: boolean;

    try {
      ({ success } = await reportLimiter.limit(ip));
    } catch (error) {
      console.error("Report rate limiter failed:", error);

      return NextResponse.json(
        { error: "Report service is temporarily unavailable." },
        { status: 503 }
      );
    }

    if (!success) {
      return NextResponse.json(
        { error: "Too many report requests. Please try again later." },
        { status: 429 }
      );
    }

    let body: unknown;

    try {
      body = await readJsonBody(request);
    } catch (error) {
      if (error instanceof Error && error.message === "BODY_TOO_LARGE") {
        return NextResponse.json(
          { error: "Request body is too large. Maximum size is 16 KB." },
          { status: 413 }
        );
      }

      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = reportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid report data." },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdmin();

    const { data, error } = await supabase
      .from("reports")
      .insert({ report_data: parsed.data })
      .select("id")
      .single();

    if (error) {
      console.error("Report save failed:", error.message);

      return NextResponse.json(
        { error: "Unable to create public report." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, reportId: data.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Report API error:", error);

    return NextResponse.json(
      { error: "Unexpected server error." },
      { status: 500 }
    );
  }
}
