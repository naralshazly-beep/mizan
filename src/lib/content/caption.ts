import type { TrendItem } from "@/lib/trends/types";

/** Post caption built from a trend's hook, slides and hashtags. */
export function buildCaption(item: Pick<TrendItem, "hook" | "slides" | "hashtags">): string {
  return [
    item.hook,
    "",
    ...item.slides.map((s, i) => `${i + 1}. ${s.title} — ${s.body}`),
    "",
    item.hashtags.map((h) => `#${h}`).join(" "),
  ].join("\n");
}
