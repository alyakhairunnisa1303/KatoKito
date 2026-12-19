import knowledgeBase from "./knowledge_base.json";

export type KatoType = "Kato Mandaki" | "Kato Manurun" | "Kato Mandata" | "Kato Malereang";

export interface KatoRule {
  name: KatoType;
  label: string;
  kepada: string;
  ciri: string;
  logat: string;
  contoh: string[];
  hindari: string[];
}

export interface PetatahPetitih {
  id: string;
  teks: string;
  arti: string;
  makna: string;
  konteks: string[];
  rujukan: string;
}

export interface Kosakata {
  kata: string;
  arti: string;
  kelas: "kata ganti" | "sapaan" | "kata kerja" | "kata sifat" | "partikel" | "ungkapan" | "kata benda";
  catatan: string;
  contoh?: string;
  cocokUntuk: KatoType[] | "umum";
}

export const KATO_NAN_AMPEK = knowledgeBase.katoNanAmpek as KatoRule[];
export const KOSAKATA = knowledgeBase.kosakata as Kosakata[];
export const PETATAH_PETITIH = knowledgeBase.petatahPetitih as PetatahPetitih[];
export const SUMBER_RUJUKAN: string[] = knowledgeBase.sumberRujukan;

export function pickPetatah(context: string): PetatahPetitih {
  const ctx = context.toLowerCase();
  const match = PETATAH_PETITIH.filter((p) => p.konteks.some((k) => ctx.includes(k.toLowerCase())));
  const pool = match.length > 0 ? match : PETATAH_PETITIH;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function buildKnowledgeContext(): string {
  const kato = KATO_NAN_AMPEK.map(
    (k) => `- ${k.name} (${k.kepada})\n  Ciri: ${k.ciri}\n  Logat: ${k.logat}\n  Contoh: ${k.contoh.join(" | ")}\n  Hindari: ${k.hindari.join(", ")}`
  ).join("\n");
  const kosa = KOSAKATA.map((k) => `- ${k.kata} = ${k.arti} [${k.kelas}] (${k.catatan})${k.contoh ? ` Contoh: ${k.contoh}` : ""}`).join("\n");
  const petitih = PETATAH_PETITIH.map((p) => `- "${p.teks}" | Arti: ${p.arti} | Makna: ${p.makna}`).join("\n");
  const rujukan = SUMBER_RUJUKAN.map((r) => `- ${r}`).join("\n");
  return `RUJUKAN:\n${rujukan}\n\nKATO NAN AMPEK:\n${kato}\n\nKOSA KATA MINANG KURASI (makna mengacu kamus/rujukan):\n${kosa}\n\nPETATAH-PETITIH KURASI (pilih yang paling relevan, JANGAN mengarang pepatah baru; arti/makna HARUS persis):\n${petitih}`;
}

export function normalizeKatoName(name: string): KatoType {
  const n = (name || "").toLowerCase();
  if (n.includes("manurun")) return "Kato Manurun";
  if (n.includes("mandata")) return "Kato Mandata";
  if (n.includes("malereng") || n.includes("malereang")) return "Kato Malereang";
  return "Kato Mandaki";
}
