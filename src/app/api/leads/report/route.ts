
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { getClientIp } from "@/lib/security/client-ip";

const MAX_BODY_SIZE = 16 * 1024;

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const redis =
  redisUrl && redisToken
    ? new Redis({
        url: redisUrl,
        token: redisToken,
      })
    : null;

const emailLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "1 h"),
      prefix: "tokenlens:email:ip",
    })
  : null;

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
  email: z.string().trim().email().max(254),
  monthlySavingsUsd: z.number().finite().min(0).max(1_000_000),
  annualSavingsUsd: z.number().finite().min(0).max(12_000_000),

  committedCapacityEnabled: z.boolean().default(false),
  committedCapacitySavingsUsd: z.number().finite().min(0).default(0),

  workloads: z.array(
    z.object({
      provider: z.string().min(1).max(50),
      model: z.string().min(1).max(120),
    })
  ).min(1).max(10),
});

const formatUsd = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);

    if (!ip) {
      return NextResponse.json(
        { error: "Unable to identify request source." },
        { status: 503 }
      );
    }

    if (!emailLimiter) {
      return NextResponse.json(
        { error: "Email service security is not configured." },
        { status: 503 }
      );
    }

    let rateLimitResult;

    try {
      rateLimitResult = await emailLimiter.limit(ip);
    } catch (error) {
      console.error("Email rate-limit service error:", error);

      return NextResponse.json(
        { error: "Email protection is temporarily unavailable." },
        { status: 503 }
      );
    }

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many email requests. Please try again later." },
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
        { error: "Invalid report information." },
        { status: 400 }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Email service is not configured." },
        { status: 503 }
      );
    }

    const resend = new Resend(apiKey);

    const {
      email,
      monthlySavingsUsd,
      annualSavingsUsd,
      committedCapacityEnabled,
      committedCapacitySavingsUsd,
      workloads,
    } = parsed.data;

    const workloadRows = workloads
      .map(
        (workload) => `
          <tr>
            <td style="padding:10px;border-bottom:1px solid #e2e8f0;">
              ${escapeHtml(workload.provider)}
            </td>
            <td style="padding:10px;border-bottom:1px solid #e2e8f0;">
              ${escapeHtml(workload.model)}
            </td>
          </tr>
        `
      )
      .join("");

    const committedCapacitySection = committedCapacityEnabled
      ? `
        <div style="margin-top:16px;padding:18px;background:#ecfeff;border-radius:12px;">
          <p style="margin:0;color:#0e7490;">Committed capacity savings (assumed 20%)</p>
          <h2 style="margin-bottom:0;">${formatUsd(committedCapacitySavingsUsd)}/month</h2>
          <p style="font-size:12px;color:#64748b;">
            Additional estimated savings from committed capacity.
            This is an assignment assumption, not a guaranteed provider discount.
          </p>
        </div>
      `
      : `
        <p style="margin-top:16px;color:#64748b;font-size:13px;">
          Committed capacity optimization was not enabled for this report.
        </p>
      `;

    const { error } = await resend.emails.send({
      from:
        process.env.RESEND_FROM_EMAIL ||
        "TokenLens <onboarding@resend.dev>",
      to: [email],
      subject: "Your TokenLens optimization report",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#0f172a;">
          <h1 style="color:#0891b2;">Your TokenLens Report</h1>
          <p>Here is a summary of your estimated LLM cost optimization.</p>

          <div style="padding:18px;background:#f1f5f9;border-radius:12px;">
            <p>Estimated monthly savings</p>
            <h2>${formatUsd(monthlySavingsUsd)}</h2>
            <p>Estimated annual savings</p>
            <h2>${formatUsd(annualSavingsUsd)}</h2>
          </div>

          ${committedCapacitySection}

          <h3>Your workloads</h3>
          <table style="width:100%;border-collapse:collapse;text-align:left;">
            <thead>
              <tr>
                <th style="padding:10px;">Provider</th>
                <th style="padding:10px;">Model</th>
              </tr>
            </thead>
            <tbody>${workloadRows}</tbody>
          </table>

          <p style="margin-top:24px;color:#64748b;font-size:13px;">
            These figures are estimates based on catalog pricing and modeled
            assumptions. Actual savings may vary.
          </p>
          <p>Thanks for using TokenLens.</p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend email error:", error.message);

      return NextResponse.json(
        { error: "Unable to send your report email." },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Report email sent successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Report email API error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred while sending the report." },
      { status: 500 }
    );
  }
}
