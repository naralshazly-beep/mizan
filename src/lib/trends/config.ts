/**
 * What the daily job looks at. Edit these to change the niche/region of
 * the morning report — no other code needs to change.
 */
export const TREND_CATEGORIES = [
  "شحن وإكسسوارات موبايل",
  "سماعات وصوتيات",
  "ساعات ذكية",
  "إضاءة وسيت أب",
  "أخبار وإطلاقات تقنية",
  "الأكثر مبيعًا في الماركت بليس",
  "منتجات ترند على السوشيال",
  "مواسم وعروض",
] as const;

/** Audience the content ideas are written for. */
export const TARGET_AUDIENCE =
  "متسوقين أونلاين في الإمارات والخليج على تيك توك وإنستجرام، بيشتروا إلكترونيات وإكسسوارات من noon و Amazon و Trendyol. المحتوى لمتجر إلكترونيات وإكسسوارات: يبيّن المنتج، يحل مشكلة، أو يركب على الترند عشان يبيع";

/** How many trend items to produce per day. */
export const ITEMS_PER_DAY = 10;

export const TRENDS_MODEL = "claude-opus-5-5";
