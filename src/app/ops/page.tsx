import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { dayInZone, dayStart } from "@/lib/ops/dates";
import type { OpsTask, Order } from "@/lib/ops/types";
import type { TrendItem } from "@/lib/trends/types";
import { TasksCard } from "./TasksCard";

function formatAmount(n: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
}

export default async function TodayPage() {
  const supabase = await createClient();
  const today = dayInZone(0);
  const yesterday = dayInZone(-1);

  const [{ data: yOrders }, { data: dueOrders }, { data: report }, { data: tasks }] =
    await Promise.all([
      supabase
        .from("orders")
        .select("amount, currency, quantity")
        .eq("status", "new")
        .gte("order_date", dayStart(yesterday))
        .lt("order_date", dayStart(today)),
      supabase
        .from("orders")
        .select("id")
        .eq("status", "new")
        .lte("ship_by", today)
        .gte("order_date", dayStart(dayInZone(-14))),
      supabase
        .from("trend_reports")
        .select("id, report_date")
        .order("report_date", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("ops_tasks")
        .select("id, title, done, created_at")
        .or(`done.eq.false,done_at.gte.${dayStart(today)}`)
        .order("done")
        .order("created_at"),
    ]);

  const { data: topTrends } = report
    ? await supabase
        .from("trend_items")
        .select("id, title, category, audience_interest, status")
        .eq("report_id", report.id)
        .order("audience_interest", { ascending: false })
        .limit(3)
    : { data: [] };

  const { count: reviewCount } = report
    ? await supabase
        .from("trend_items")
        .select("id", { count: "exact", head: true })
        .eq("report_id", report.id)
        .eq("status", "review")
    : { count: 0 };

  const orders = (yOrders ?? []) as Pick<Order, "amount" | "currency" | "quantity">[];
  const sales = orders.reduce((sum, o) => sum + (o.amount ?? 0), 0);
  const unpriced = orders.filter((o) => o.amount == null).length;

  const kpis = [
    { label: "أوردرات امبارح", value: String(orders.length), href: "/ops/store" },
    {
      label: "مبيعات امبارح",
      value: `${formatAmount(sales)} AED`,
      hint: unpriced > 0 ? `+ ${unpriced} من غير سعر` : undefined,
      href: "/ops/store",
    },
    {
      label: "لازم تتشحن النهارده",
      value: String(dueOrders?.length ?? 0),
      tone: (dueOrders?.length ?? 0) > 0 ? "text-warning" : undefined,
      href: "/ops/store",
    },
    { label: "ترندات للمراجعة", value: String(reviewCount ?? 0), href: "/ops/trends?status=review" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {kpis.map((k) => (
          <Link
            key={k.label}
            href={k.href}
            className="flex flex-col gap-1 rounded-card border border-border bg-surface p-4 shadow-card transition-colors duration-150 hover:border-accent/40"
          >
            <span className="text-caption text-text-muted">{k.label}</span>
            <span className={`text-section-title font-bold tabular-nums ${k.tone ?? "text-text"}`}>
              {k.value}
            </span>
            {k.hint && <span className="text-caption text-text-muted">{k.hint}</span>}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-body font-bold text-text">أهم 3 ترندات</h2>
            <Link href="/ops/trends" className="text-caption text-accent">
              الكل ←
            </Link>
          </div>
          {(topTrends ?? []).length === 0 ? (
            <p className="text-caption text-text-muted">لسه مفيش تقرير النهارده.</p>
          ) : (
            <ol className="flex flex-col gap-2">
              {(topTrends as Pick<TrendItem, "id" | "title" | "category" | "audience_interest">[]).map(
                (t, i) => (
                  <li key={t.id}>
                    <Link
                      href={`/ops/trends#${t.id}`}
                      className="flex items-start gap-3 rounded-control p-2 transition-colors duration-150 hover:bg-accent/5"
                    >
                      <span className="text-body font-bold text-accent">{i + 1}</span>
                      <span className="flex flex-1 flex-col">
                        <span className="text-body text-text">{t.title}</span>
                        <span className="text-caption text-text-muted">
                          {t.category} · اهتمام {t.audience_interest}/10
                        </span>
                      </span>
                    </Link>
                  </li>
                ),
              )}
            </ol>
          )}
        </Card>

        <TasksCard tasks={(tasks ?? []) as OpsTask[]} />
      </div>
    </div>
  );
}
