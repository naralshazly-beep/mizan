import { createClient } from "@/lib/supabase/server";
import { TREND_STATUSES, type TrendItem, type TrendReport } from "@/lib/trends/types";
import { TrendsClient } from "./TrendsClient";

// "Generate now" runs the full research job inside a server action.
export const maxDuration = 300;

export default async function TrendsPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; status?: string }>;
}) {
  const supabase = await createClient();

  const { date, status } = await searchParams;

  const { data: reports } = await supabase
    .from("trend_reports")
    .select("id, report_date, overview, created_at")
    .order("report_date", { ascending: false })
    .limit(30);

  const allReports = (reports ?? []) as TrendReport[];
  const report = allReports.find((r) => r.report_date === date) ?? allReports[0] ?? null;

  let items: TrendItem[] = [];
  if (report) {
    const { data } = await supabase
      .from("trend_items")
      .select(
        "id, position, category, title, summary, why_trending, analysis, audience_interest, sentiment, content_angle, hook, slides, hashtags, sources, status",
      )
      .eq("report_id", report.id)
      .order("position", { ascending: true });
    items = (data ?? []) as TrendItem[];
  }

  return (
    <TrendsClient
      report={report}
      reportDates={allReports.map((r) => r.report_date)}
      items={items}
      initialStatus={TREND_STATUSES.find((s) => s === status)}
    />
  );
}
