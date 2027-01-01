import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { dayInZone, dayStart } from "@/lib/ops/dates";
import { PLATFORMS, PLATFORM_LABELS, type Order } from "@/lib/ops/types";

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
}

export default async function StorePage() {
  const supabase = await createClient();
  const today = dayInZone(0);
  const since = dayStart(dayInZone(-29));

  const { data } = await supabase
    .from("orders")
    .select("id, platform, order_number, order_date, ship_by, product, sku, quantity, amount, currency, status")
    .gte("order_date", since)
    .order("order_date", { ascending: false });

  const orders = (data ?? []) as Order[];
  const live = orders.filter((o) => o.status === "new");
  const cancelled = orders.length - live.length;

  const byPlatform = PLATFORMS.map((p) => {
    const list = live.filter((o) => o.platform === p);
    return {
      platform: p,
      count: list.length,
      sales: list.reduce((s, o) => s + (o.amount ?? 0), 0),
      unpriced: list.some((o) => o.amount == null),
    };
  }).filter((p) => p.count > 0);

  const productMap = new Map<string, { product: string; units: number; sales: number }>();
  for (const o of live) {
    const key = o.sku || o.product;
    const row = productMap.get(key) ?? { product: o.product, units: 0, sales: 0 };
    row.units += o.quantity;
    row.sales += o.amount ?? 0;
    productMap.set(key, row);
  }
  const topProducts = [...productMap.values()].sort((a, b) => b.units - a.units).slice(0, 5);

  const due = live.filter((o) => o.ship_by && o.ship_by <= today && o.order_date >= dayStart(dayInZone(-3)));

  if (orders.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-section-title font-bold">لسه مفيش أوردرات</h2>
        <p className="text-body text-text-muted">
          الأوردرات بتتسحب تلقائي كل صباح من إيميلات Trendyol و noon و Amazon.
        </p>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-caption text-text-muted">
        آخر 30 يوم · {live.length} أوردر{cancelled > 0 ? ` · ${cancelled} اتلغى` : ""}
      </p>

      <div className="grid gap-3 sm:grid-cols-3">
        {byPlatform.map((p) => (
          <Card key={p.platform} className="flex flex-col gap-1 p-4">
            <span className="text-caption text-text-muted">{PLATFORM_LABELS[p.platform]}</span>
            <span className="text-section-title font-bold tabular-nums text-text">{p.count} أوردر</span>
            <span className="text-caption text-text-muted">
              {p.sales > 0 ? `${fmt(p.sales)} AED` : "السعر مش في الإيميل"}
            </span>
          </Card>
        ))}
      </div>

      {due.length > 0 && (
        <Card className="flex flex-col gap-2 border-warning/40">
          <h2 className="text-body font-bold text-warning">لازم تتشحن ({due.length})</h2>
          <ul className="flex flex-col gap-1">
            {due.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 text-body">
                <span className="truncate text-text">{o.product}</span>
                <span className="shrink-0 text-caption text-text-muted">
                  {PLATFORM_LABELS[o.platform]} · قبل {o.ship_by}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <h2 className="text-body font-bold text-text">الأكثر مبيعًا</h2>
          <ol className="flex flex-col gap-2">
            {topProducts.map((p, i) => (
              <li key={p.product} className="flex items-start gap-3">
                <span className="text-body font-bold text-accent">{i + 1}</span>
                <span className="flex-1 text-body text-text">{p.product}</span>
                <span className="shrink-0 text-caption tabular-nums text-text-muted">{p.units} قطعة</span>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="flex flex-col gap-3">
          <h2 className="text-body font-bold text-text">آخر الأوردرات</h2>
          <ul className="flex flex-col divide-y divide-border">
            {orders.slice(0, 8).map((o) => (
              <li key={o.id} className="flex flex-col gap-0.5 py-2">
                <span className={`truncate text-body ${o.status === "cancelled" ? "text-text-muted line-through" : "text-text"}`}>
                  {o.product}
                </span>
                <span className="flex items-center gap-2 text-caption text-text-muted">
                  <Badge tone="neutral">{PLATFORM_LABELS[o.platform]}</Badge>
                  {o.order_date.slice(0, 10)}
                  {o.amount != null && ` · ${fmt(o.amount)} ${o.currency ?? ""}`}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
