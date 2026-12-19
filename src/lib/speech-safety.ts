import type { KatoType } from "@/data/knowledge";

/**
 * Seed terms are deliberately paired with context checks. UNP studies describe
 * Minangkabau makian as context dependent (anger, insult, joking, or intimacy),
 * so animal/food/disease words alone must not trigger a harsh-language label.
 * Sources: Ningsih (2018), https://repository.unp.ac.id/id/eprint/4697/ ;
 * Revita & Fathiya (2020), https://doi.org/10.30957/lingua.v17i1.689
 */
const STRONG_TERMS = [
  "goblok", "tolol", "bego", "dongo", "bodoh", "bangsat", "bajingan", "brengsek",
  "kampret", "bacot", "tai", "kontol", "memek", "pantek", "pukimak", "lonte", "sialan", "kurang ajar",
  "kanciang", "kancuang", "kalera", "lancirik", "tumbuang"
];

// These can also name real animals, foods, or conditions; only flag them when
// they are directed at someone or clearly reported as an insult.
const CONTEXTUAL_TERMS = [
  "anjing", "anjiang", "anjir", "anjay", "babi", "baruak", "beruk", "palasik", "boco", "gilo",
  "banalu", "jilatang", "palai", "lompong", "setan", "ubilih", "anjiang balai",
  "kumbang cirik"
];

const RUDE_ADDRESS = ["oi", "woi", "woy", "oy"];
const TARGET_CUES = new Set(["dasar", "kau", "kamu", "waang", "ang", "lu", "lo", "kalian", "awak"]);
const REPORTED_SPEECH = /\b(bilang|berkata|ngomong|mengatakan|mengata|dimaki|memaki|dihina|menghina|dibentak|berteriak|bacaruik|mangatoan|kata kasar|makian|umpatan)\b/;

export const SUMBER_BAHASA_KASAR = [
  "Ningsih (2018), Nomina Makian dalam Bahasa Minangkabau di Terminal Aua Kuniang Bukittinggi — https://repository.unp.ac.id/id/eprint/4697/",
  "Revita & Fathiya (2020), Bahasa Makian untuk Fungsi Keakraban di Kalangan Anak Muda Minangkabau — https://doi.org/10.30957/lingua.v17i1.689"
];

function normalizeText(value: string): string {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}

function hasWholePhrase(text: string, phrase: string): boolean {
  return ` ${text} `.includes(` ${phrase} `);
}

function isDirected(text: string, phrase: string): boolean {
  const words = text.split(" ");
  const parts = phrase.split(" ");
  const start = words.findIndex((_, index) => parts.every((part, offset) => words[index + offset] === part));
  if (start < 0) return false;
  const around = words.slice(Math.max(0, start - 3), Math.min(words.length, start + parts.length + 3));
  const precedingWords = words.slice(0, start).join(" ");
  const minangHostileVocative = /\b(?:indak|ndak|nda|tak)\s+nio\b.*\b(?:den|aden|ambo)\b(?:\s+(?:doh|do))?\s*$/.test(precedingWords);
  return around.some((word) => TARGET_CUES.has(word) || RUDE_ADDRESS.includes(word))
    || REPORTED_SPEECH.test(text)
    || minangHostileVocative;
}

export function detectAbusiveLanguage(value: string): string[] {
  const text = normalizeText(value);
  if (!text) return [];
  const found = new Set<string>();
  for (const term of STRONG_TERMS) if (hasWholePhrase(text, term)) found.add(term);
  for (const term of CONTEXTUAL_TERMS) {
    if (hasWholePhrase(text, term) && (text === term || isDirected(text, term))) found.add(term);
  }
  for (const term of RUDE_ADDRESS) {
    if (hasWholePhrase(text, term) && (text === term || REPORTED_SPEECH.test(text) || /^\s*(oi|woi|woy|oy)\b/.test(text) || /\b(mamak|mama|ibu|ayah|bapak|guru|tetua)\b/.test(text))) found.add(term);
  }
  return [...found].sort((a, b) => b.length - a.length);
}

function sapaanUntuk(target: KatoType, lawanBicara = ""): string {
  const lawan = normalizeText(lawanBicara);
  if (target === "Kato Manurun") return "Nak";
  if (target === "Kato Mandata") return "Sanak";
  if (target === "Kato Malereng") return "Amak";
  if (lawan.includes("nenek")) return "Nenek";
  if (lawan.includes("niniak")) return "Niniak Mamak";
  if (lawan.includes("guru")) return "Guru";
  if (lawan.includes("ayah") || lawan.includes("bapak")) return "Bapak";
  if (lawan.includes("ibu") || lawan.includes("orang tua")) return "Ibu";
  return "Mamak";
}

export function deescalationReply(target: KatoType, lawanBicara = ""): {
  ringkas: string;
  halus: string;
  artiRingkas: string;
  artiHalus: string;
} {
  const sapaan = sapaanUntuk(target, lawanBicara);
  if (target === "Kato Manurun") return {
    ringkas: "Nak, kato tadi kurang elok. Cubo ulangi jo kato nan labiah baik yo.",
    halus: "Nak, ambo indak sanang jo kato tadi. Bia kito tenang dulu, lalu bicarakan elok-elok yo.",
    artiRingkas: "Nak, kata-kata tadi kurang baik. Coba sampaikan lagi dengan kata yang lebih baik, ya.",
    artiHalus: "Nak, saya kurang nyaman dengan kata-kata tadi. Mari tenang dulu, lalu bicarakan baik-baik."
  };
  if (target === "Kato Mandata") return {
    ringkas: `${sapaan}, ambo indak sanang jo kato tadi. Yoklah kito bicarakan elok-elok.`,
    halus: `${sapaan}, ambo paham mungkin kau sedang kesal. Ambo indak sanang jo kato tadi; yoklah kito tenang dulu lalu cari jalan keluarnyo.`,
    artiRingkas: `${sapaan}, saya kurang nyaman dengan kata-kata tadi. Yuk kita bicarakan baik-baik.`,
    artiHalus: `${sapaan}, saya paham mungkin kamu sedang kesal. Saya kurang nyaman dengan kata-kata tadi; mari tenang dulu lalu cari jalan keluarnya.`
  };
  if (target === "Kato Malereng") return {
    ringkas: `${sapaan}, ambo indak sanang jo kato tadi. Buliah kito rundiang elok-elok?`,
    halus: `${sapaan}, mohon maaf, ambo indak sanang jo kato tadi. Buliah kito tenang dulu, lalu rundiang dengan baik?`,
    artiRingkas: `${sapaan}, saya kurang nyaman dengan kata-kata tadi. Bolehkah kita membicarakannya dengan baik?`,
    artiHalus: `${sapaan}, mohon maaf, saya kurang nyaman dengan kata-kata tadi. Bolehkah kita tenang dulu lalu membicarakannya dengan baik?`
  };
  return {
    ringkas: `${sapaan}, ambo indak sanang jo kato tadi. Buliah kito bicarakan elok-elok?`,
    halus: `Ampun ${sapaan}, ambo paham mungkin ${sapaan} sedang kesal. Ambo indak sanang jo kato tadi; buliah kito tenang dulu lalu bicarakan masalahnyo?`,
    artiRingkas: `${sapaan}, saya kurang nyaman dengan kata-kata tadi. Bolehkah kita membicarakannya baik-baik?`,
    artiHalus: `Mohon ${sapaan}, saya paham mungkin ${sapaan} sedang kesal. Saya kurang nyaman dengan kata-kata tadi; boleh kita tenang dulu lalu membicarakan masalahnya?`
  };
}
