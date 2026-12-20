export type MinangDialect = "umum" | "agam" | "limapuluh" | "pesisir";
export type AudioSpeed = "normal" | "pelan";

export interface DialectProfile {
  id: MinangDialect;
  label: string;
  shortLabel: string;
  rate: number;
  pitch: number;
  intonationNote: string;
}

export const MINANG_DIALECTS: Record<MinangDialect, DialectProfile> = {
  umum: {
    id: "umum",
    label: "Ragam Umum (Padang / Pariaman)",
    shortLabel: "Umum",
    rate: 0.88,
    pitch: 0.98,
    intonationNote: "Vokal akhir -o diucapkan lembut; akhiran -k dibaca hentian halus (')."
  },
  agam: {
    id: "agam",
    label: "Agam – Tanah Datar",
    shortLabel: "Agam–Tanah Datar",
    rate: 0.86,
    pitch: 0.94,
    intonationNote: "Diftong ia/ua mantap, nada sedang-tenang, akhiran -k tidak meledak."
  },
  limapuluh: {
    id: "limapuluh",
    label: "Limapuluh Kota",
    shortLabel: "Limapuluh Kota",
    rate: 0.92,
    pitch: 1.0,
    intonationNote: "Ritme tutur sedikit lebih cepat dan tegas dengan jeda antarfrasa yang jelas."
  },
  pesisir: {
    id: "pesisir",
    label: "Pesisir Selatan",
    shortLabel: "Pesisir",
    rate: 0.84,
    pitch: 0.92,
    intonationNote: "Intonasi mendayu dan halus, memberi penekanan lembut di akhir kalimat."
  }
};

const VOWEL_RE = /[aiueo]/i;

function splitWordSyllables(word: string): string {
  const clean = word.trim();
  if (clean.length <= 3) return clean;

  // Replace trailing glottal -k after a vowel with soft apostrophe cue
  const normalized = clean.replace(/([aiueo])k$/i, "$1'");
  const chars = [...normalized];
  const parts: string[] = [];
  let current = "";

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const next = chars[i + 1] || "";
    const afterNext = chars[i + 2] || "";
    current += ch;

    if (!VOWEL_RE.test(ch)) continue;

    // Keep Minang diphthongs (ia, ua, ai, au, oi) together
    if (
      (ch.toLowerCase() === "i" && next.toLowerCase() === "a") ||
      (ch.toLowerCase() === "u" && next.toLowerCase() === "a") ||
      (ch.toLowerCase() === "a" && (next.toLowerCase() === "i" || next.toLowerCase() === "u")) ||
      (ch.toLowerCase() === "o" && next.toLowerCase() === "i")
    ) {
      current += next;
      i += 1;
      const post = chars[i + 1] || "";
      const post2 = chars[i + 2] || "";
      if (post && !VOWEL_RE.test(post) && post !== "'" && VOWEL_RE.test(post2)) {
        parts.push(current);
        current = "";
      }
      continue;
    }

    // Handle double vowel hiatus like "baa" -> "ba-a"
    if (VOWEL_RE.test(next) && ch.toLowerCase() === next.toLowerCase()) {
      parts.push(current);
      current = "";
      continue;
    }

    // Standard CV boundary
    if (next && !VOWEL_RE.test(next) && next !== "'" && VOWEL_RE.test(afterNext)) {
      parts.push(current);
      current = "";
    }
  }

  if (current) parts.push(current);
  return parts.join("-");
}

/**
 * Menghasilkan panduan ejaan pengucapan Minangkabau per suku kata.
 */
export function buildPronunciationGuide(text: string, dialect: MinangDialect): {
  syllables: string;
  note: string;
} {
  const tokens = text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      const match = token.match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}'-]+)([^\p{L}\p{N}]*)$/u);
      if (!match) return token;
      const [, lead, core, trail] = match;
      return `${lead}${splitWordSyllables(core)}${trail}`;
    });

  return {
    syllables: tokens.join(" "),
    note: MINANG_DIALECTS[dialect].intonationNote
  };
}

/**
 * Menyesuaikan teks Minang agar dibaca lebih alami oleh engine TTS id-ID.
 */
export function toMinangSpeechText(text: string, dialect: MinangDialect, speed: AudioSpeed): string {
  let adapted = text
    .replace(/\bbaa\b/gi, "ba a")
    // Soft glottal stop for final -k after vowels so id-ID TTS does not over-aspirate
    .replace(/([aiueo])k\b/gi, "$1h")
    // Smooth "ia" / "ua" diphthongs before glottal
    .replace(/iah\b/gi, "iya")
    .replace(/uah\b/gi, "uwa");

  if (dialect === "agam" || dialect === "pesisir") {
    adapted = adapted.replace(/\bo\b/gi, "o,");
  }

  if (speed === "pelan") {
    adapted = adapted
      .replace(/,\s*/g, ", ... ")
      .replace(/\b(yo|lah|tu|ko|nan)\b/gi, "$1,");
  }

  return adapted;
}

export function getSpeechParams(dialect: MinangDialect, speed: AudioSpeed): { rate: number; pitch: number } {
  const profile = MINANG_DIALECTS[dialect];
  const rate = speed === "pelan" ? Math.max(0.62, Number((profile.rate - 0.2).toFixed(2))) : profile.rate;
  return { rate, pitch: profile.pitch };
}
