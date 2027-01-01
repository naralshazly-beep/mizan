"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addTask(title: string) {
  const clean = title.trim().slice(0, 200);
  if (!clean) return { error: "اكتب المهمة الأول." };
  const supabase = await createClient();
  const { error } = await supabase.from("ops_tasks").insert({ title: clean });
  if (error) return { error: error.message };
  revalidatePath("/ops");
  return { ok: true };
}

export async function toggleTask(id: string, done: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("ops_tasks")
    .update({ done, done_at: done ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/ops");
  return { ok: true };
}

export async function deleteTask(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("ops_tasks").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/ops");
  return { ok: true };
}
