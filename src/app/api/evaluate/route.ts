import { NextRequest, NextResponse } from "next/server";
import { callGeminiJSON, pickPetatah, RAG_CONTEXT, validPetatah, normalize, KATO_NAN_AMPEK, normalizeKatoName, SUMBER_RUJUKAN, getMamakTemplate, isMamakLawan, getPetatahById } from "@/lib/rag";

export const runtime = "nodejs";

export type DiffItem = { kata_salah: string; saran_benar: string; alasan: string };
export type Breakdown = { etika_posisi: number; kehalusan_diksi: number; relevansi_filosofi: number };
export type Evaluation = {
  kato_terdeteksi: string;
  target_kato: string;
  status_etika: string;
  skor_total: number;
  breakdown_skor: Breakdown;
  diff_checker: DiffItem[];
  saran_kalimat_minang: string;
  balasan_karakter: string;
  petatah_petitih: string;
  catatan?: string;
  sumber?: string;
  rujukan?: string[];
};

type Req = {
  pesan: string;
  target: string;
  lawanBicara: string;
  situasi: string;
  persona?: string;
  contohJawabanBaik?: string;
  contohBalasanBaik?: string;
  contohBalasanBuruk?: string;
};

function clamp(n: number) { return Math.max(0, Math.min(100, Math.round(n))); }

function mamakEvaluasi(body: Req): Evaluation {
  const t = getMamakTemplate(`${body.situasi || ""} ${body.contohJawabanBaik || ""}`);
  const n = normalize(body.pesan);
  const toks = new Set(n.split(" "));
  const has = (w: string) => (w.includes(" ") ? n.includes(w) : toks.has(w));
  const diff: DiffItem[] = [];
  let penalti = 0;

  const kataKasar = ["oi", "woi", "woy", "we", "bro"].filter(has);
  if (kataKasar.length > 0) {
    kataKasar.forEach((kata) => {
      diff.push({ kata_salah: kata, saran_benar: "Ampun Mamak", alasan: `'${kata}' terlalu akrab/kasar; gunakan sapaan hormat 'Ampun Mamak'.` });
    });
    penalti += 35 + (kataKasar.length - 1) * 10;
    if (!has("ampun") && !has("mohon")) penalti += 12;
    if (!has("ambo")) penalti += 12;
  }

  if (has("den") || has("aden")) {
    diff.push({ kata_salah: has("den") ? "den" : "aden", saran_benar: "ambo", alasan: "Gunakan 'ambo' untuk merendah diri saat Kato Mandaki." });
    penalti += 18;
  }
  if (has("awak")) {
    diff.push({ kata_salah: "awak", saran_benar: "ambo", alasan: "'Awak' terlalu akrab untuk Mamak; pakai 'ambo'." });
    penalti += 18;
  }
  if (has("waang") || has("kau") || has("lu")) {
    diff.push({ kata_salah: has("waang") ? "waang" : has("kau") ? "kau" : "lu", saran_benar: "Mamak", alasan: "Panggilan ini kurang hormat untuk yang dituakan." });
    penalti += 18;
  }
  const kataGaul = ["makasi", "makasih", "thanks", "thank"].find((w) => n.includes(w));
  if (kataGaul) {
    diff.push({ kata_salah: kataGaul, saran_benar: "tarimo kasih", alasan: "Pakai ungkapan Minang 'tarimo kasih', bukan 'makasi/thanks'." });
    penalti += 12;
  }
  if (has("ya") && !has("yo")) {
    diff.push({ kata_salah: "ya", saran_benar: "yo", alasan: "Partikel 'yo' lebih wajar dan menghaluskan tutur Minang." });
    penalti += 9;
  }
  const kataUtang = n.includes("berutang budi") ? "berutang budi" : n.includes("utang budi") ? "utang budi" : "";
  if (kataUtang) {
    diff.push({ kata_salah: kataUtang, saran_benar: "tarimo budi", alasan: "'Tarimo budi' lebih natural daripada 'berutang budi' dalam kalimat Minang." });
    penalti += 10;
  }

  const skor = clamp(94 - penalti);
  const status = skor >= 80 ? "Tepat" : skor >= 60 ? "Cukup Tepat" : "Kurang Tepat";
  const katoSalah = diff.some((d) => ["den", "aden", "awak", "waang", "kau", "lu", "oi", "woi", "woy", "we", "bro"].includes(d.kata_salah));
  const terdeteksi = katoSalah ? "Kato Mandata" : "Kato Mandaki";
  const p = getPetatahById(t.petatahId);
  const breakdown: Breakdown = {
    etika_posisi: clamp(skor + (katoSalah ? -12 : 3)),
    kehalusan_diksi: clamp(skor - diff.length * 6),
    relevansi_filosofi: clamp(skor + (t.kunci === "terima-kasih" ? 4 : 2))
  };

  return {
    kato_terdeteksi: terdeteksi,
    target_kato: "Kato Mandaki",
    status_etika: status,
    skor_total: skor,
    breakdown_skor: breakdown,
    diff_checker: diff.slice(0, 4),
    saran_kalimat_minang: t.saranEvaluasi,
    balasan_karakter: skor >= 80
      ? (body.contohBalasanBaik || "Alhamdulillah, sanang hati Mamak mandanganyo. Elok bana tutur sanak.")
      : (body.contohBalasanBuruk || "Iyo, samo-samo Nak. Tapi lain kali cubo mangecek labiah elok jo Mamak yo, pakai 'ambo' bukan 'den'."),
    petatah_petitih: p.teks,
    catatan: "Dinilai dengan kurasi khusus percakapan Mamak (Kato Mandaki).",
    sumber: "Kurasi Mamak + Mini-RAG (Kamus/ABS-SBK)",
    rujukan: SUMBER_RUJUKAN
  };
}


function heuristik(body: Req): Evaluation {
  const n = normalize(body.pesan);
  const target = normalizeKatoName(body.target);
  const toks = new Set(n.split(" "));
  const has = (w: string) => (w.includes(" ") ? n.includes(w) : toks.has(w));
  const sopan = ["ampun","maaf","mohon","buliah","tarimo","kasih","tolong","yo","sanak","mak","mamak","uda","uni","apak","ambo","wak","rundiang","badao","elok","saketek","restu","maharok","insyaallah","mintuo","pak","buk"];
  const kasar = ["waang","kau","lu","oi","woi","woy","we","bro","bego","goblok","bodoh","sial","anjing","babi","bacot","sombong","terserah"];
  const nSopan = sopan.filter(has).length;
  const nKasar = kasar.filter(has).length;

  let terdeteksi = target;
  if ((has("waang") || has("kau") || has("lu") || has("oi") || has("woi") || has("woy") || has("we") || has("bro")) && (target === "Kato Mandaki" || target === "Kato Malereng")) terdeteksi = "Kato Mandata";
  if ((has("aden") || has("den")) && (target === "Kato Mandaki" || target === "Kato Malereng")) terdeteksi = "Kato Mandata";

  let skor = 68 + nSopan * 5 - nKasar * 15;
  if (n.length < 12) skor -= 10;
  if ((has("den") || has("aden") || has("awak")) && (target === "Kato Mandaki" || target === "Kato Malereng")) skor -= 18;
  if ((has("waang") || has("kau") || has("lu")) && (target === "Kato Mandaki" || target === "Kato Malereng")) skor -= 18;
  if (target === "Kato Malereng" && (n.includes("rundiang") || n.includes("badao") || n.includes("eloknyo") || n.includes("wak ambo"))) skor += 8;
  if (target === "Kato Mandaki" && (has("ambo") || has("ampun") || has("mohon") || has("buliah"))) skor += 8;
  if ((n.includes("makasi") || n.includes("thanks") || n.includes("thank")) && (target === "Kato Mandaki")) skor -= 8;
  skor = clamp(skor);
  const status = skor >= 80 ? "Tepat" : skor >= 60 ? "Cukup Tepat" : "Kurang Tepat";

  const diff: DiffItem[] = [];
  const map: Record<string, [string, string]> = {
    waang: ["Mamak/sanak", "Panggilan 'waang/kau' kurang hormat untuk yang dituakan; pakai panggilan sesuai posisi."],
    kau: ["sanak", "Gunakan sapaan yang lebih hormat sesuai lawan bicara."],
    aden: ["ambo", "Gunakan 'ambo' saat merendah ke orang tua/mamak (Kato Mandaki)."],
    den: ["ambo", "Gunakan 'ambo' sebagai bentuk merendah diri."],
    lu: ["awak/sanak", "Kata ini kasar/tidak sesuai adat Minang."],
    oi: ["Ampun/sapaan hormat", "Panggilan 'oi' terlalu akrab dan terasa kasar untuk yang dituakan."],
    woi: ["Ampun/sapaan hormat", "Panggilan 'woi' terlalu akrab dan terasa kasar untuk yang dituakan."],
    woy: ["Ampun/sapaan hormat", "Panggilan kasar; gunakan sapaan yang sopan."],
    we: ["Ampun/sapaan hormat", "Panggilan gaul/kasar; gunakan sapaan hormat."],
    bro: ["sanak/Mamak", "Panggilan gaul; sesuaikan dengan posisi lawan bicara."]
  };
  for (const [salah, [benar, alasan]] of Object.entries(map)) {
    if (has(salah) && diff.length < 4) diff.push({ kata_salah: salah, saran_benar: benar, alasan });
  }

  const rule = KATO_NAN_AMPEK.find((k) => k.name === target) || KATO_NAN_AMPEK[0];
  const p = pickPetatah(`${body.situasi} ${target}`);
  const breakdown: Breakdown = {
    etika_posisi: clamp(skor + (terdeteksi === target ? 5 : -12)),
    kehalusan_diksi: clamp(skor - diff.length * 8),
    relevansi_filosofi: clamp(skor + (n.includes("raso") || n.includes("restu") || n.includes("rundiang") || n.includes("mufakat") ? 8 : -2))
  };

  return {
    kato_terdeteksi: terdeteksi,
    target_kato: target,
    status_etika: status,
    skor_total: skor,
    breakdown_skor: breakdown,
    diff_checker: diff,
    saran_kalimat_minang: body.contohJawabanBaik || rule.contoh[0],
    balasan_karakter: skor >= 80 ? (body.contohBalasanBaik || "Alhamdulillah, elok bana tutur sanak. Ambo tarimo jo sanang hati.") : (body.contohBalasanBuruk || "Cubo ulangi sakali lai yo, sanak. Bia labiah elok di raso."),
    petatah_petitih: p.teks,
    catatan: "Dinilai dengan mesin aturan lokal (tanpa koneksi AI). Makna & kosa kata merujuk ke kurasi Kamus/Adat.",
    sumber: "Aturan lokal + kurasi Kato Nan Ampek",
    rujukan: SUMBER_RUJUKAN
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Req;
    if (!body.pesan?.trim()) return NextResponse.json({ error: "Pesan kosong" }, { status: 400 });
    const target = normalizeKatoName(body.target || "Kato Mandaki");

    if (target === "Kato Mandaki" && isMamakLawan(body.lawanBicara)) {
      return NextResponse.json(mamakEvaluasi({ ...body, target }));
    }

    const system = `Kamu adalah "KatoLoka", evaluator etika tutur Minangkabau.
Nilai kalimat pengguna berdasarkan target Kato Nan Ampek dan konteks budaya Minang.

ATURAN:
1. Gunakan KONTEKS KURASI (Kamus Minangkabau-Indonesia Balai Bahasa Sumbar, KBBI, Kato Nan Ampek/petatah-petitih LKAAM-BAM). DILARANG mengarang petatah-petitih baru.
2. Bahasa Minang harus natural.
3. Skor 0-100. status_etika: "Tepat" (>=80), "Cukup Tepat" (60-79), "Kurang Tepat" (<60).
4. breakdown_skor: etika_posisi, kehalusan_diksi, relevansi_filosofi (0-100).
5. diff_checker: array kata bermasalah pada input pengguna. kata_salah HARUS muncul di teks pengguna. Jika tidak ada, []. Beri alasan etika yang jelas.
6. saran_kalimat_minang: versi perbaikan yang sopan & natural sesuai target.
7. balasan_karakter: balasan 1-2 kalimat dari sudut pandang lawan bicara, sesuai persona.
8. petatah_petitih harus persis dari daftar kurasi.
9. Keluarkan HANYA JSON valid.

KONTEKS KURASI:
${RAG_CONTEXT}

FORMAT JSON:
{
  "kato_terdeteksi":"Kato Mandaki|Kato Manurun|Kato Mandata|Kato Malereng",
  "target_kato":"${target}",
  "status_etika":"Tepat|Cukup Tepat|Kurang Tepat",
  "skor_total":0,
  "breakdown_skor":{"etika_posisi":0,"kehalusan_diksi":0,"relevansi_filosofi":0},
  "diff_checker":[{"kata_salah":"...","saran_benar":"...","alasan":"..."}],
  "saran_kalimat_minang":"...",
  "balasan_karakter":"...",
  "petatah_petitih":"(persis dari kurasi)"
}`;

    const prompt = `Target kato: ${target}
Lawan bicara: ${body.lawanBicara}
Situasi: ${body.situasi}
Persona lawan bicara: ${body.persona || "-"}
Contoh jawaban baik: ${body.contohJawabanBaik || "-"}
Kalimat pengguna: "${body.pesan}"

Nilai kalimat pengguna.`;
    const out = (await callGeminiJSON(system, prompt)) as Evaluation | null;
    if (out && typeof out.skor_total === "number") {
      const n = normalize(body.pesan);
      out.kato_terdeteksi = normalizeKatoName(out.kato_terdeteksi || target);
      out.target_kato = target;
      out.skor_total = clamp(out.skor_total);
      out.breakdown_skor = {
        etika_posisi: clamp(out.breakdown_skor?.etika_posisi ?? out.skor_total),
        kehalusan_diksi: clamp(out.breakdown_skor?.kehalusan_diksi ?? out.skor_total),
        relevansi_filosofi: clamp(out.breakdown_skor?.relevansi_filosofi ?? out.skor_total)
      };
      out.diff_checker = Array.isArray(out.diff_checker)
        ? out.diff_checker.filter((d) => d && d.kata_salah && n.includes(normalize(d.kata_salah))).slice(0, 4)
        : [];
      out.petatah_petitih = validPetatah(out.petatah_petitih || "", `${body.situasi} ${target}`);
      out.sumber = "Gemini + kurasi lokal (Mini-RAG)";
      out.rujukan = SUMBER_RUJUKAN;
      return NextResponse.json(out);
    }
    return NextResponse.json(heuristik({ ...body, target }));
  } catch {
    return NextResponse.json({ error: "Evaluasi gagal" }, { status: 500 });
  }
}


