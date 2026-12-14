
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { getClientIp } from "@/lib/security/client-ip";

const MAX_BODY_SIZE = 16 * 1024;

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

const priceAlertSchema = z.object({
  email: z.string().trim().email().max(254),
  workloads: z.array(
    z.object({
      provider: z.enum([
        "OpenAI",
        "Anthropic",
        "Google",
        "Mistral",
        "DeepSeek",
        "Groq",
        "Together",
      ]),
      model: z.string().trim().min(1).max(120),
    }).strict()
  ).min(1).max(10),
}).strict();

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const priceAlertLimiter =
  redisUrl && redisToken
    ? new Ratelimit({
        redis: new Redis({ url: redisUrl, token: redisToken }),
        limiter: Ratelimit.slidingWindow(5, "1 h"),
        prefix: "tokenlens:price-alerts:ip",
      })
    : null;

export async function POST(request: NextRequest) {
  try {
    if (!priceAlertLimiter) {
      return NextResponse.json(
        { error: "Price alert service is temporarily unavailable." },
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
      ({ success } = await priceAlertLimiter.limit(ip));
    } catch (error) {
      console.error("Price alert rate limiter failed:", error);

      return NextResponse.json(
        { error: "Price alert service is temporarily unavailable." },
        { status: 503 }
      );
    }

    if (!success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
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

    const parsed = priceAlertSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid price alert information.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { email, workloads } = parsed.data;

    // Normalize selected models to generate a stable subscription key.
    const workloadKey = JSON.stringify(
      [...new Set(
        workloads.map(
          (workload) =>
            `${workload.provider}:${workload.model.toLowerCase()}`
        )
      )].sort()
    );

    const supabase = createSupabaseAdmin();

    const { error } = await supabase.from("price_alerts").insert({
      email: email.toLowerCase(),
      workloads,
      workload_key: workloadKey,
    });

    // PostgreSQL unique violation: same email and same models.
    if (error?.code === "23505") {
      return NextResponse.json(
        {
          success: true,
          message: "You are already subscribed to these price alerts.",
        },
        { status: 200 }
      );
    }

    if (error) {
      console.error("Price alert database insertion failed:", error.message);

      return NextResponse.json(
        { error: "Unable to save your price alert right now." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Your price alert subscription has been saved. Automated price notifications are not active yet.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Price alert API error:", error);

    return NextResponse.json(
      { error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
