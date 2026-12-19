import { buildKnowledgeContext as _b, KATO_NAN_AMPEK, PETATAH_PETITIH, PETATAH_PEMULA, KOSAKATA, SUMBER_LOGAT, SUMBER_RUJUKAN, pickPetatah as _pick, normalizeKatoName, getMamakTemplate, isMamakLawan, getPetatahById } from "@/data/knowledge";
import type { KatoType, MamakTemplate } from "@/data/knowledge";

export const RAG_CONTEXT = _b();

export function extractJson<T>(text: string): T | null {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try { return JSON.parse(cleaned) as T; } catch {}
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try { return JSON.parse(cleaned.slice(start, end + 1)) as T; } catch {}
  }
  return null;
}

export async function callGeminiJSON(system: string, prompt: string): Promise<unknown | null> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey, "Api-Revision": "2026-05-20" },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        system_instruction: system,
        input: prompt,
        generation_config: { max_output_tokens: 1000 }
      })
    });
    if (!res.ok) return null;
    return extractJson(interactionText(await res.json()));
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function callGeminiJSONWithSearch(system: string, prompt: string): Promise<{
  value: unknown | null;
  sources: string[];
  searchQueries: string[];
  error?: "missing_key" | "quota" | "model" | "api" | "network";
}> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const empty = (error: "missing_key" | "quota" | "model" | "api" | "network") => ({ value: null, sources: [], searchQueries: [], error });
  if (!apiKey) return empty("missing_key");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey, "Api-Revision": "2026-05-20" },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        system_instruction: system,
        input: prompt,
        tools: [{ type: "google_search" }],
        generation_config: { max_output_tokens: 1400 }
      })
    });
    if (!res.ok) {
      console.error("Gemini grounded request failed", res.status);
      return empty(res.status === 429 ? "quota" : res.status === 404 ? "model" : "api");
    }
    const data = await res.json();
    const steps = data?.interaction?.steps || data?.steps || [];
    const text = interactionText(data);
    const annotations = steps
      .filter((step: { type?: string }) => step.type === "model_output")
      .flatMap((step: { content?: Array<{ type?: string; annotations?: Array<Record<string, unknown>> }> }) => step.content || [])
      .filter((block: { type?: string }) => block.type === "text")
      .flatMap((block: { annotations?: Array<Record<string, unknown>> }) => block.annotations || []);
    const sources: string[] = annotations
      .filter((annotation: Record<string, unknown>) => annotation.type === "url_citation" && typeof annotation.url === "string" && annotation.url.startsWith("https://"))
      .map((annotation: Record<string, unknown>) => typeof annotation.title === "string" ? `${annotation.title} | ${annotation.url}` : String(annotation.url));
    const searchQueries = steps
      .filter((step: { type?: string }) => step.type === "google_search_call")
      .flatMap((step: { arguments?: { queries?: string[] } }) => step.arguments?.queries || []);
    return {
      value: extractJson(text),
      sources: [...new Set(sources)].slice(0, 6),
      searchQueries: [...new Set<string>(searchQueries)].slice(0, 5)
    };
  } catch {
    return empty("network");
  } finally {
    clearTimeout(timeout);
  }
}

function interactionText(data: any): string {
  if (typeof data?.interaction?.output_text === "string") return data.interaction.output_text;
  if (typeof data?.output_text === "string") return data.output_text;
  const steps = data?.interaction?.steps || data?.steps || [];
  return steps
    .filter((step: { type?: string }) => step.type === "model_output")
    .flatMap((step: { content?: Array<{ type?: string; text?: string }> }) => step.content || [])
    .filter((block: { type?: string }) => block.type === "text")
    .map((block: { text?: string }) => block.text || "")
    .join("\n");
}

export function normalize(s: string) {
  return s.toLowerCase().replace(/[^\p{L}\p{N}\s']/gu, " ").replace(/\s+/g, " ").trim();
}

export function validPetatah(teks: string, context: string): string {
  const set = new Set(PETATAH_PETITIH.map((p) => normalize(p.teks)));
  if (teks && set.has(normalize(teks))) {
    const hit = PETATAH_PETITIH.find((p) => normalize(p.teks) === normalize(teks));
    return hit ? hit.teks : teks.trim();
  }
  return pickPetatah(context).teks;
}

export function guessKato(lawan: string): KatoType {
  const l = lawan.toLowerCase();
  if (l.match(/mamak|ortu|orang tua|ayah|ibu|bapak|uni|uda|guru|tetua|nenek|andung|inyik|niniak|penghulu|\bpak\b|\bbuk\b|\bmak\b/)) return "Kato Mandaki";
  if (l.match(/adik|kemenakan|anak|keponakan/)) return "Kato Manurun";
  if (l.match(/sebaya|kawan|teman|sahabat|kolega/)) return "Kato Mandata";
  if (l.match(/mertua|mintuo|besan|sumando|ipar/)) return "Kato Malereng";
  return "Kato Mandaki";
}

export function findKosakata(teks: string, limit = 6) {
  const n = normalize(teks);
  const toks = new Set(n.split(" "));
  const hits = KOSAKATA.filter((k) => {
    const kk = normalize(k.kata);
    if (kk.includes("/")) return kk.split("/").some((p) => toks.has(p.trim()) || n.includes(p.trim()));
    if (kk.includes(" ")) return n.includes(kk);
    return toks.has(kk);
  });
  return hits.slice(0, limit);
}

export function pickPetatah(context: string) {
  return _pick(context);
}

export { KATO_NAN_AMPEK, PETATAH_PETITIH, PETATAH_PEMULA, KOSAKATA, SUMBER_LOGAT, SUMBER_RUJUKAN, normalizeKatoName, getMamakTemplate, isMamakLawan, getPetatahById };
export type { MamakTemplate };
