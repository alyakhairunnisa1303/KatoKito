<<<<<<< HEAD
﻿import { buildKnowledgeContext as _b, KATO_NAN_AMPEK, PETATAH_PETITIH, KOSAKATA, SUMBER_RUJUKAN, pickPetatah as _pick, normalizeKatoName } from "@/data/knowledge";
import type { KatoType } from "@/data/knowledge";
=======
﻿import { buildKnowledgeContext as _b, KATO_NAN_AMPEK, PETATAH_PETITIH, KOSAKATA, SUMBER_LOGAT, SUMBER_RUJUKAN, pickPetatah as _pick, normalizeKatoName, getMamakTemplate, isMamakLawan, getPetatahById } from "@/data/knowledge";
import type { KatoType, MamakTemplate } from "@/data/knowledge";
>>>>>>> master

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
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  if (!apiKey) return null;
  const controller = new AbortController();
<<<<<<< HEAD
  const timeout = setTimeout(() => controller.abort(), 2500);
=======
  const timeout = setTimeout(() => controller.abort(), 12000);
>>>>>>> master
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
            temperature: 0.2,
            topP: 0.85,
            maxOutputTokens: 1000,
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
<<<<<<< HEAD
  if (l.match(/mamak|ortu|orang tua|ayah|ibu|bapak|uni|uda|guru|tetua|niniak|penghulu|\bpak\b|\bbuk\b|\bmak\b/)) return "Kato Mandaki";
  if (l.match(/adik|kemenakan|anak|keponakan/)) return "Kato Manurun";
  if (l.match(/sebaya|kawan|teman|sahabat|kolega/)) return "Kato Mandata";
  if (l.match(/mertua|mintuo|besan|sumando|ipar/)) return "Kato Malereang";
=======
  if (l.match(/mamak|ortu|orang tua|ayah|ibu|bapak|uni|uda|guru|tetua|nenek|andung|inyik|niniak|penghulu|\bpak\b|\bbuk\b|\bmak\b/)) return "Kato Mandaki";
  if (l.match(/adik|kemenakan|anak|keponakan/)) return "Kato Manurun";
  if (l.match(/sebaya|kawan|teman|sahabat|kolega/)) return "Kato Mandata";
  if (l.match(/mertua|mintuo|besan|sumando|ipar/)) return "Kato Malereng";
>>>>>>> master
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

<<<<<<< HEAD
export { KATO_NAN_AMPEK, PETATAH_PETITIH, KOSAKATA, SUMBER_RUJUKAN, normalizeKatoName };
=======
export { KATO_NAN_AMPEK, PETATAH_PETITIH, KOSAKATA, SUMBER_LOGAT, SUMBER_RUJUKAN, normalizeKatoName, getMamakTemplate, isMamakLawan, getPetatahById };
export type { MamakTemplate };
>>>>>>> master
