
import { notFound } from "next/navigation";
import { z } from "zod";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import type { Metadata } from "next";

export const instant = false;

const reportSchema = z.object({
  baselineMonthlyCostUsd: z.number(),
  optimizedMonthlyCostUsd: z.number(),
  monthlySavingsUsd: z.number(),
  annualSavingsUsd: z.number(),

  committedCapacityEnabled: z.boolean().default(false),
  committedCapacitySavingsUsd: z.number().min(0).default(0),

  workloads: z.array(
    z.object({
      provider: z.string(),
      model: z.string(),
      requestsPerMonth: z.number(),
      inputTokensPerRequest: z.number(),
      outputTokensPerRequest: z.number(),
    })
  ),
});

async function getReport(id: string) {
  if (!z.string().uuid().safeParse(id).success) return null;

  const supabase = createSupabaseAdmin();

  const { data, error } = await supabase
    .from("reports")
    .select("report_data")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;

  const parsed = reportSchema.safeParse(data.report_data);
  return parsed.success ? parsed.data : null;
}

function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) {
    return { title: "Report Not Found | TokenLens" };
  }

  const title = `Save ${formatUsd(report.monthlySavingsUsd)}/month with TokenLens`;
  const description = `See how this AI workload can save ${formatUsd(report.annualSavingsUsd)} annually.`;

  const imageUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/og/${id}`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: "TokenLens savings report",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) notFound();

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-semibold tracking-widest text-cyan-400">
          TOKENLENS
        </p>

        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
          Public Optimization Report
        </h1>

        <p className="mt-3 text-slate-400">
          AI workload cost analysis and optimization results.
        </p>

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          {[
            ["Current monthly spend", report.baselineMonthlyCostUsd],
            ["Optimized monthly spend", report.optimizedMonthlyCostUsd],
            ["Monthly savings", report.monthlySavingsUsd],
            ["Annual savings", report.annualSavingsUsd],
          ].map(([label, value]) => (
            <div
              key={String(label)}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <p className="text-sm text-slate-400">{label}</p>
              <p className="mt-2 text-3xl font-bold">
                {formatUsd(Number(value))}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Committed capacity
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Assumed flat 20% discount on remaining optimized spending.
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                report.committedCapacityEnabled
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {report.committedCapacityEnabled ? "Enabled" : "Disabled"}
            </span>
          </div>

          <p className="mt-4 text-2xl font-bold">
            {formatUsd(report.committedCapacitySavingsUsd)}
            <span className="ml-2 text-sm font-normal text-slate-400">
              additional monthly savings
            </span>
          </p>

          <p className="mt-2 text-xs text-slate-500">
            This is an estimate based on an assignment assumption, not a
            guaranteed provider discount.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold">Workload breakdown</h2>

          <div className="mt-4 space-y-4">
            {report.workloads.map((workload, index) => (
              <div
                key={`${workload.provider}-${workload.model}-${index}`}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <h3 className="font-semibold">
                  {workload.provider} · {workload.model}
                </h3>

                <div className="mt-3 grid gap-2 text-sm text-slate-400 sm:grid-cols-3">
                  <p>
                    Requests/month:{" "}
                    {workload.requestsPerMonth.toLocaleString()}
                  </p>
                  <p>
                    Input tokens/request:{" "}
                    {workload.inputTokensPerRequest.toLocaleString()}
                  </p>
                  <p>
                    Output tokens/request:{" "}
                    {workload.outputTokensPerRequest.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-10 text-center text-sm text-slate-500">
          Generated with TokenLens · Public report
        </p>
      </div>
    </main>
  );
}
