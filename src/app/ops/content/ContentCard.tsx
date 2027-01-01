"use client";

import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { buildCaption } from "@/lib/content/caption";
import type { TrendItem } from "@/lib/trends/types";
import { markPublished, retryDesign, setPublishOn } from "./actions";

const DESIGN_TILE: Record<TrendItem["design_status"], { icon: string; label: string; className: string }> = {
  ready: { icon: "✓", label: "التصميم جاهز", className: "bg-positive/10 text-positive" },
  queued: { icon: "⏳", label: "بيتصمم بالليل", className: "bg-accent/5 text-text-muted" },
  none: { icon: "⏳", label: "بيتصمم بالليل", className: "bg-accent/5 text-text-muted" },
  failed: { icon: "!", label: "التصميم وقع", className: "bg-negative/10 text-negative" },
};

const BTN =
  "rounded-control border border-border px-3 py-2 text-caption font-semibold text-text transition-colors duration-150 hover:border-accent/50 disabled:opacity-50";

export function ContentCard({ item }: { item: TrendItem }) {
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState<"caption" | "script" | null>(null);
  const [showScript, setShowScript] = useState(false);
  const isPublished = item.status === "published";

  async function copy(kind: "caption" | "script") {
    const text = kind === "caption" ? buildCaption(item) : (item.reel_script ?? "");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // Clipboard unavailable — nothing to do.
    }
  }

  return (
    <Card className={`flex flex-col gap-3 p-4 ${isPublished ? "opacity-70" : ""}`}>
      <div className="flex gap-3">
        <div
          className={`flex h-24 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-control text-center text-caption ${DESIGN_TILE[item.design_status].className}`}
        >
          <span className="text-section-title">{DESIGN_TILE[item.design_status].icon}</span>
          <span className="px-1">{DESIGN_TILE[item.design_status].label}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-body font-bold leading-snug text-text">{item.title}</h3>
          <div className="flex flex-wrap gap-1">
            <Badge tone="neutral">{item.category}</Badge>
            {isPublished && <Badge tone="success">اتنشر</Badge>}
          </div>
          {!isPublished && (
            <label className="mt-1 flex items-center gap-2 text-caption text-text-muted">
              ينزل يوم
              <input
                type="date"
                defaultValue={item.publish_on ?? ""}
                disabled={pending}
                onChange={(e) =>
                  startTransition(async () => void (await setPublishOn(item.id, e.target.value)))
                }
                className="rounded-control border border-border bg-surface px-2 py-1 text-caption text-text"
              />
            </label>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {item.canva_edit_url && (
          <a href={item.canva_edit_url} target="_blank" rel="noreferrer" className={BTN}>
            افتح في Canva
          </a>
        )}
        <button type="button" onClick={() => copy("caption")} className={BTN}>
          {copied === "caption" ? "اتنسخ ✓" : "انسخ الكابشن"}
        </button>
        {item.reel_script && (
          <button type="button" onClick={() => setShowScript((v) => !v)} className={BTN}>
            سكريبت ريل
          </button>
        )}
        {item.design_status === "failed" && (
          <button
            type="button"
            disabled={pending}
            onClick={() => startTransition(async () => void (await retryDesign(item.id)))}
            className={BTN}
          >
            جرّب تاني
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(async () => void (await markPublished(item.id, !isPublished)))}
          className={`${BTN} ${isPublished ? "" : "border-accent bg-accent text-white hover:bg-accent-hover"}`}
        >
          {isPublished ? "رجّعه" : "✓ نزل"}
        </button>
      </div>

      {showScript && item.reel_script && (
        <div className="flex flex-col gap-2 rounded-control bg-accent/5 p-3">
          <p className="whitespace-pre-line text-caption leading-relaxed text-text">{item.reel_script}</p>
          <button type="button" onClick={() => copy("script")} className={`${BTN} self-start`}>
            {copied === "script" ? "اتنسخ ✓" : "انسخ السكريبت"}
          </button>
        </div>
      )}
      {item.design_error && <p className="text-caption text-negative">{item.design_error}</p>}
    </Card>
  );
}
