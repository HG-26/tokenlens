
import { ImageResponse } from "next/og";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { z } from "zod";

const reportSchema = z.object({
  monthlySavingsUsd: z.number().finite(),
  annualSavingsUsd: z.number().finite(),
  committedCapacityEnabled: z.boolean().default(false),
  committedCapacitySavingsUsd: z.number().finite().min(0).default(0),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!z.string().uuid().safeParse(id).success) {
    return new Response("Invalid report ID", { status: 400 });
  }

  const supabase = createSupabaseAdmin();

  const { data, error } = await supabase
    .from("reports")
    .select("report_data")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return new Response("Report not found", { status: 404 });
  }

  const parsed = reportSchema.safeParse(data.report_data);

  if (!parsed.success) {
    return new Response("Invalid report data", { status: 404 });
  }

  const {
    monthlySavingsUsd,
    annualSavingsUsd,
    committedCapacityEnabled,
    committedCapacitySavingsUsd,
  } = parsed.data;

  const money = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "70px",
          background: "#020617",
          color: "white",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#22d3ee" }}>
          TOKENLENS
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 54,
            fontWeight: 700,
            marginTop: 35,
          }}
        >
          Your AI costs, optimized.
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 30,
            color: "#94a3b8",
            marginTop: 25,
          }}
        >
          Estimated monthly savings
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 88,
            fontWeight: 800,
            color: "#4ade80",
            marginTop: 10,
          }}
        >
          {money(monthlySavingsUsd)}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 26,
            color: "#94a3b8",
            marginTop: 25,
          }}
        >
          Annual savings: {money(annualSavingsUsd)}
        </div>

        {committedCapacityEnabled && (
          <div
            style={{
              display: "flex",
              fontSize: 23,
              color: "#22d3ee",
              marginTop: 18,
            }}
          >
            Committed capacity savings:{" "}
            {money(committedCapacitySavingsUsd)}/month
          </div>
        )}
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
