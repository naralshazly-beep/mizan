"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function update(id: string, patch: Record<string, unknown>) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("trend_items")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/ops/content");
  revalidatePath("/ops");
  return { ok: true };
}

export async function setPublishOn(id: string, date: string | null) {
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "تاريخ غلط." };
  return update(id, { publish_on: date || null });
}

export async function markPublished(id: string, published: boolean) {
  return update(id, { status: published ? "published" : "scheduled" });
}

export async function retryDesign(id: string) {
  return update(id, { design_status: "queued", design_error: null });
}
