import { buildKnowledgeContext as _b, KATO_NAN_AMPEK, PETATAH_PETITIH, PETATAH_PEMULA, KOSAKATA, SUMBER_LOGAT, SUMBER_RUJUKAN, pickPetatah as _pick, normalizeKatoName, getMamakTemplate, isMamakLawan, getPetatahById } from "@/data/knowledge";
import type { KatoType, MamakTemplate } from "@/data/knowledge";
import openMinangLexicon from "@/data/open_minang_lexicon.json";

type OpenLexiconEntry = { minang: string; indonesia: string };
const OPEN_MINANG_LEXICON = openMinangLexicon as OpenLexiconEntry[];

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

export type GroundingError = "missing_key" | "limit" | "model" | "api" | "network";
export type GroundedJSON = {
  value: unknown | null;
  sources: string[];
  searchQueries: string[];
  error?: GroundingError;
};

/** Enables Gemini's Google Search tool and returns citations attached to model output. */
export async function callGeminiJSONWithSearch(system: string, prompt: string): Promise<GroundedJSON> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const empty = (error: GroundingError): GroundedJSON => ({ value: null, sources: [], searchQueries: [], error });
  if (!apiKey) return empty("missing_key");
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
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
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { error?: { status?: string } } | null;
      const status = body?.error?.status || "";
      const error: GroundingError = response.status === 429 ? "limit" : response.status === 404 ? "model" : response.status === 401 || response.status === 403 ? "api" : "api";
      console.warn("Gemini Search grounding unavailable", response.status, status);
      return empty(error);
    }

    const data = await response.json();
    const steps = data?.interaction?.steps || data?.steps || [];
    const sources: string[] = [];
    for (const step of steps) {
      if (step?.type !== "model_output") continue;
      for (const block of step.content || []) {
        if (block?.type !== "text") continue;
        for (const annotation of block.annotations || []) {
          if (annotation?.type !== "url_citation") continue;
          const citation = annotation.url_citation || annotation;
          const url = typeof citation.url === "string" ? citation.url : "";
          if (!url.startsWith("https://")) continue;
          const title = typeof citation.title === "string" && citation.title.trim() ? citation.title.trim() : url;
          sources.push(`${title} | ${url}`);
        }
      }
    }
    const searchQueries = steps
      .filter((step: { type?: string }) => step?.type === "google_search_call")
      .flatMap((step: { arguments?: { queries?: string[] } }) => step.arguments?.queries || []);
    return {
      value: extractJson(interactionText(data)),
      sources: [...new Set(sources)].slice(0, 6),
      searchQueries: [...new Set<string>(searchQueries)].slice(0, 5)
    };
  } catch {
    return empty("network");
  } finally {
    clearTimeout(timeout);
  }
}

interface InteractionStep {
  type?: string;
  content?: Array<{ type?: string; text?: string }>;
}

interface InteractionResponse {
  output_text?: string;
  steps?: InteractionStep[];
  interaction?: {
    output_text?: string;
    steps?: InteractionStep[];
  };
}

function interactionText(data: InteractionResponse | null | undefined): string {
  if (typeof data?.interaction?.output_text === "string") return data.interaction.output_text;
  if (typeof data?.output_text === "string") return data.output_text;
  const steps = data?.interaction?.steps || data?.steps || [];
  return steps
    .filter((step) => step.type === "model_output")
    .flatMap((step) => step.content || [])
    .filter((block) => block.type === "text")
    .map((block) => block.text || "")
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

/** Supplemental lexical matches from the open MinangNLP dictionary.
 * These are word-level hints only; they do not establish etiquette or proverb meaning.
 */
export function findOpenLexicon(teks: string, limit = 8) {
  const n = normalize(teks);
  const tokens = new Set(n.split(" "));
  const curated = new Set(KOSAKATA.map((entry) => normalize(entry.kata)));
  const hits: OpenLexiconEntry[] = [];
  for (const entry of OPEN_MINANG_LEXICON) {
    const word = normalize(entry.minang);
    if (!word || curated.has(word)) continue;
    const matched = word.includes(" ") ? n.includes(word) : tokens.has(word);
    if (matched) hits.push(entry);
    if (hits.length >= limit) break;
  }
  return hits;
}

export function pickPetatah(context: string) {
  return _pick(context);
}

export { KATO_NAN_AMPEK, PETATAH_PETITIH, PETATAH_PEMULA, KOSAKATA, SUMBER_LOGAT, SUMBER_RUJUKAN, normalizeKatoName, getMamakTemplate, isMamakLawan, getPetatahById };
export type { MamakTemplate };
