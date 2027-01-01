import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import type { TrendItem } from "@/lib/trends/types";
import { ContentCard } from "./ContentCard";

export default async function ContentPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("trend_items")
    .select(
      "id, title, category, hook, slides, hashtags, status, design_status, canva_edit_url, design_error, publish_on, reel_script, updated_at",
    )
    .in("status", ["scheduled", "published"])
    .order("publish_on", { ascending: true, nullsFirst: false })
    .order("updated_at", { ascending: false })
    .limit(60);

  const items = (data ?? []) as (TrendItem & { updated_at: string })[];
  const upcoming = items.filter((i) => i.status === "scheduled");
  const published = items.filter((i) => i.status === "published").slice(0, 6);

  if (items.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-section-title font-bold">مفيش محتوى معتمد لسه</h2>
        <p className="text-body text-text-muted">
          اعتمد ترند من تبويب «الترندات» وهيتصمم على Canva بالليل ويظهر هنا الصبح.
        </p>
      </Card>
    );
  }

  const ready = upcoming.filter((i) => i.design_status === "ready").length;
  const designing = upcoming.filter((i) => i.design_status === "queued").length;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-caption text-text-muted">
        {ready} جاهز للنشر{designing > 0 ? ` · ${designing} بيتصمم` : ""}
      </p>

      {upcoming.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {upcoming.map((item) => (
            <ContentCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {published.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-body font-bold text-text-muted">اتنشر مؤخرًا</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {published.map((item) => (
              <ContentCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
