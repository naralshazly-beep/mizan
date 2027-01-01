export const PLATFORMS = ["trendyol", "noon", "amazon"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABELS: Record<Platform, string> = {
  trendyol: "Trendyol",
  noon: "noon",
  amazon: "Amazon",
};

export type Order = {
  id: string;
  platform: Platform;
  order_number: string;
  order_date: string;
  ship_by: string | null;
  product: string;
  sku: string | null;
  quantity: number;
  amount: number | null;
  currency: string | null;
  status: "new" | "cancelled";
};

export type OpsTask = {
  id: string;
  title: string;
  done: boolean;
  created_at: string;
};
