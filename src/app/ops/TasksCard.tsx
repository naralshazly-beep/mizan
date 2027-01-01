"use client";

import { useRef, useState, useTransition } from "react";
import { Card } from "@/components/ui/Card";
import type { OpsTask } from "@/lib/ops/types";
import { addTask, deleteTask, toggleTask } from "./actions";

export function TasksCard({ tasks }: { tasks: OpsTask[] }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    const title = inputRef.current?.value ?? "";
    startTransition(async () => {
      const result = await addTask(title);
      if (result.error) setError(result.error);
      else {
        setError(null);
        if (inputRef.current) inputRef.current.value = "";
      }
    });
  }

  const open = tasks.filter((t) => !t.done).length;

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-body font-bold text-text">مهام النهارده</h2>
        {tasks.length > 0 && (
          <span className="text-caption text-text-muted">
            {open === 0 ? "خلصت كله 🎉" : `فاضل ${open}`}
          </span>
        )}
      </div>

      {tasks.length > 0 && (
        <ul className="flex flex-col gap-1">
          {tasks.map((t) => (
            <li key={t.id} className="group flex items-center gap-3 rounded-control p-2 hover:bg-accent/5">
              <input
                type="checkbox"
                checked={t.done}
                disabled={pending}
                onChange={(e) => startTransition(async () => void (await toggleTask(t.id, e.target.checked)))}
                className="h-4 w-4 accent-[var(--color-accent)]"
                aria-label={t.title}
              />
              <span className={`flex-1 text-body ${t.done ? "text-text-muted line-through" : "text-text"}`}>
                {t.title}
              </span>
              <button
                type="button"
                onClick={() => startTransition(async () => void (await deleteTask(t.id)))}
                className="text-caption text-text-muted opacity-0 transition-opacity duration-150 hover:text-negative group-hover:opacity-100"
                aria-label="امسح"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onAdd} className="flex gap-2">
        <input
          ref={inputRef}
          placeholder="ضيف مهمة..."
          className="flex-1 rounded-control border border-border bg-surface px-3 py-2 text-body text-text placeholder:text-text-muted"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-control bg-accent px-4 py-2 text-body font-semibold text-white disabled:opacity-50"
        >
          ضيف
        </button>
      </form>
      {error && <p className="text-caption text-negative">{error}</p>}
    </Card>
  );
}
