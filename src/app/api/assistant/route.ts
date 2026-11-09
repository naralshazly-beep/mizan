import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import { todayInReportZone } from "@/lib/trends/generate";
import {
  ASSISTANT_MODEL,
  MAX_HISTORY,
  MAX_MESSAGE_CHARS,
  buildSystemPrompt,
  type ChatMessage,
} from "@/lib/assistant/config";

export const maxDuration = 120;

const MAX_CONTINUATIONS = 3;

function parseMessages(body: unknown): ChatMessage[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) {
    return null;
  }
  const raw = (body as { messages: unknown[] }).messages;
  const messages: ChatMessage[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim().slice(0, MAX_MESSAGE_CHARS);
    if (text) messages.push({ role, content: text });
  }
  const recent = messages.slice(-MAX_HISTORY);
  // The conversation sent to the model must start and end with the user.
  while (recent.length && recent[0].role !== "user") recent.shift();
  if (!recent.length || recent[recent.length - 1].role !== "user") return null;
  return recent;
}

async function loadTrendsContext(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: report } = await supabase
    .from("trend_reports")
    .select("id, report_date, overview")
    .order("report_date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!report) return null;

  const { data: items } = await supabase
    .from("trend_items")
    .select("category, title, summary, hook")
    .eq("report_id", report.id)
    .order("position", { ascending: true });

  const lines = (items ?? []).map(
    (i, n) => `${n + 1}. [${i.category}] ${i.title} — ${i.summary} (هوك: ${i.hook})`,
  );
  return `تقرير ${report.report_date}: ${report.overview}\n${lines.join("\n")}`;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Not signed in.", { status: 401 });

  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response("ANTHROPIC_API_KEY is not configured.", { status: 500 });
  }

  const messages = parseMessages(await request.json().catch(() => null));
  if (!messages) return new Response("Invalid messages.", { status: 400 });

  const trendsContext = await loadTrendsContext(supabase).catch(() => null);
  const system = buildSystemPrompt(todayInReportZone(), trendsContext);
  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const convo: Anthropic.Beta.BetaMessageParam[] = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      try {
        for (let i = 0; i <= MAX_CONTINUATIONS; i++) {
          const response = client.beta.messages.stream(
            {
              model: ASSISTANT_MODEL,
              max_tokens: 8000,
              betas: ["server-side-fallback-2026-07-01"],
              fallbacks: "default",
              output_config: { effort: "low" },
              system,
              tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 5 }],
              messages: convo,
            },
            { signal: request.signal },
          );
          response.on("text", (text) => controller.enqueue(encoder.encode(text)));
          const final = await response.finalMessage();

          if (final.stop_reason === "refusal") {
            controller.enqueue(encoder.encode("\n\nمعلش، مقدرش أساعد في الطلب ده."));
            break;
          }
          if (final.stop_reason !== "pause_turn") break;
          // Server-side web search paused — resend so it resumes.
          convo.push({ role: "assistant", content: final.content });
        }
      } catch (error) {
        if (!request.signal.aborted) {
          console.error("assistant stream failed", error);
          controller.enqueue(encoder.encode("\n\n⚠️ حصلت مشكلة، جرّب تاني."));
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
