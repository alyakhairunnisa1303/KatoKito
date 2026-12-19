import { buildKnowledgeContext, KATO_NAN_AMPEK, PETATAH_PETITIH, pickPetatah, normalizeKatoName } from "@/data/knowledge";

export const RAG_CONTEXT = buildKnowledgeContext();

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
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  if (!apiKey) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.25,
            topP: 0.85,
            maxOutputTokens: 900,
            responseMimeType: "application/json"
          }
        })
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") || "";
    return extractJson(text);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export function validPetatah(teks: string, context: string): string {
  const set = new Set(PETATAH_PETITIH.map((p) => p.teks.toLowerCase()));
  if (teks && set.has(teks.toLowerCase().trim())) return teks.trim();
  return pickPetatah(context).teks;
}

export function normalize(s: string) {
  return s.toLowerCase().replace(/[^\p{L}\p{N}\s'’]/gu, " ").replace(/\s+/g, " ").trim();
}

export function guessKato(lawan: string): string {
  const l = lawan.toLowerCase();
  if (l.includes("mamak") || l.includes("ortu") || l.includes("orang tua") || l.includes("guru") || l.includes("tetua") || l.includes("bapak") || l.includes("ibu") || l.includes("uni") || l.includes("uda")) return "Kato Mandaki";
  if (l.includes("adik") || l.includes("kemenakan") || l.includes("anak")) return "Kato Manurun";
  if (l.includes("sebaya") || l.includes("kawan") || l.includes("teman")) return "Kato Mandata";
  if (l.includes("mertua") || l.includes("mintuo") || l.includes("besan") || l.includes("sumando") || l.includes("penghulu")) return "Kato Malereng";
  return "Kato Mandaki";
}

export { KATO_NAN_AMPEK, PETATAH_PETITIH, pickPetatah, normalizeKatoName };
