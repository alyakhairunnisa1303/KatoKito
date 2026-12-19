import { NextRequest, NextResponse } from "next/server";
<<<<<<< HEAD
import { callGeminiJSON, pickPetatah, RAG_CONTEXT, validPetatah, normalize, KATO_NAN_AMPEK, normalizeKatoName, SUMBER_RUJUKAN } from "@/lib/rag";
=======
import { callGeminiJSON, pickPetatah, RAG_CONTEXT, validPetatah, normalize, KATO_NAN_AMPEK, normalizeKatoName, SUMBER_LOGAT, SUMBER_RUJUKAN, getMamakTemplate, isMamakLawan, getPetatahById } from "@/lib/rag";
>>>>>>> master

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
<<<<<<< HEAD
=======
function statusDariSkor(skor: number) { return skor >= 80 ? "Tepat" : skor >= 60 ? "Cukup Tepat" : "Kurang Tepat"; }

type Temuan = DiffItem & { bobot: number };

const SAPAAN_KASAR = ["oi", "woi", "woy", "we", "bro"];
const SAPAAN_HORMAT = ["ampun", "mohon", "mamak", "mak", "nenek", "bapak", "apak", "ibu", "guru", "tetua", "andung", "inyik"];

const KELOMPOK_DIKSI = [
  { kata: ["saya"], saran_benar: "ambo", alasan: "'Saya' belum merendah; pakai 'ambo' untuk Kato Mandaki.", bobot: 8, maks: 8 },
  { kata: ["den", "aden", "awak", "gue", "gua", "aku"], saran_benar: "ambo", alasan: "Kata ganti itu terlalu akrab/gaul untuk Mamak; pakai 'ambo'.", bobot: 18, maks: 36 },
  { kata: ["waang", "kau", "lu", "lo", "kamu", "kalian"], saran_benar: "Mamak/sanak", alasan: "Panggilan ini kurang hormat untuk yang dituakan.", bobot: 18, maks: 36 },
  { kata: ["bruh", "bang", "mas", "mba", "mbak", "kak", "abang", "akang", "kang", "sis", "sist", "geng", "beb", "bos"], saran_benar: "Ampun Mamak", alasan: "Sapaan gaul/terlalu akrab; gunakan 'Ampun Mamak'.", bobot: 18, maks: 36 },
  { kata: ["makasi", "makasih", "thanks", "thank"], saran_benar: "tarimo kasih", alasan: "Pakai ungkapan Minang 'tarimo kasih', bukan salam gaul/asing.", bobot: 12, maks: 12 },
  { kata: ["ya", "yah"], saran_benar: "yo", alasan: "Partikel 'yo' lebih wajar dan menghaluskan tutur Minang.", bobot: 9, maks: 9 },
  { kata: ["doh", "deh", "dong", "nih", "sih", "mah", "kok", "yoi", "oke", "ok", "wkwk", "wkw", "haha", "hehe", "lol", "sip"], saran_benar: "yo", alasan: "Partikel gaul/terlalu santai; gunakan 'yo' atau kalimat permisi.", bobot: 15, maks: 30 },
  { kata: ["bgt", "banget"], saran_benar: "bana", alasan: "Kata intensitas gaul; pakai 'bana' dalam tutur Minang.", bobot: 10, maks: 10 },
  { kata: ["indk", "nggak", "gak", "ga", "tdk"], saran_benar: "indak", alasan: "Ejaan/penolakan informal; tulis 'indak' dan sampaikan dengan lembut.", bobot: 5, maks: 15 },
  { kata: ["udah"], saran_benar: "alah", alasan: "'Alah' adalah padanan Minang yang lebih alami untuk 'sudah'.", bobot: 5, maks: 5 },
  { kata: ["gaperlu", "ga usah", "nggak usah", "gak usah"], saran_benar: "indak paralu", alasan: "Ungkapan menolak terlalu kasar; gunakan 'indak paralu' dengan sapaan.", bobot: 8, maks: 8 },
  { kata: ["berutang budi", "utang budi"], saran_benar: "tarimo budi", alasan: "'Tarimo budi' lebih natural daripada 'berutang budi' dalam kalimat Minang.", bobot: 10, maks: 10 },
  { kata: ["bego", "goblok", "bodoh", "tolol", "dongo", "sial", "sialan", "anjing", "babi", "bangsat", "kampret", "bacot", "terserah", "brengsek", "bajingan", "tai"], saran_benar: "Ampun Mamak", alasan: "Kata kasar tidak pantas dipakai untuk Mamak; ganti dengan tutur hormat.", bobot: 25, maks: 50 }
] as const;

function deteksiGrup(has: (w: string) => boolean, temuan: Temuan[]) {
  let penalti = 0;
  for (const grup of KELOMPOK_DIKSI) {
    const ketemu = grup.kata.filter((kata) => has(kata) && !grup.kata.some((lain) => lain !== kata && lain.includes(kata) && has(lain)));
    for (const kata of ketemu) {
      temuan.push({ kata_salah: kata, saran_benar: grup.saran_benar, alasan: grup.alasan, bobot: grup.bobot });
    }
    penalti += Math.min(ketemu.length * grup.bobot, grup.maks);
  }
  return penalti;
}

function rapikanTemuan(temuan: Temuan[]) {
  const kata = temuan.map((t) => t.kata_salah);
  return temuan.filter((t) => !kata.some((lain) => lain !== t.kata_salah && lain.includes(t.kata_salah)));
}

function mamakEvaluasi(body: Req): Evaluation {
  const t = getMamakTemplate(`${body.situasi || ""} ${body.contohJawabanBaik || ""}`);
  const n = normalize(body.pesan);
  const toks = new Set(n.split(" "));
  const has = (w: string) => (w.includes(" ") ? n.includes(w) : toks.has(w));
  let temuan: Temuan[] = [];
  let penalti = 0;

  const kataKasar = SAPAAN_KASAR.filter(has);
  if (kataKasar.length > 0) {
    kataKasar.forEach((kata) => {
      temuan.push({ kata_salah: kata, saran_benar: "Ampun Mamak", alasan: `'${kata}' terlalu akrab/kasar; gunakan sapaan hormat 'Ampun Mamak'.`, bobot: 35 });
    });
    penalti += 35 + (kataKasar.length - 1) * 10;
    if (!has("ampun") && !has("mohon")) penalti += 12;
    if (!has("ambo")) penalti += 12;
  }

  penalti += deteksiGrup(has, temuan);
  temuan = rapikanTemuan(temuan);

  const adaSapaan = SAPAAN_HORMAT.some(has);
  if (!adaSapaan && kataKasar.length === 0) {
    penalti += temuan.some((d) => d.bobot >= 25) ? 12 : 25;
  }

  const skor = clamp(94 - penalti);
  const status = statusDariSkor(skor);
  const katoSalah = temuan.some((d) => d.bobot >= 12);
  const terdeteksi = katoSalah ? "Kato Mandata" : "Kato Mandaki";
  const p = getPetatahById(t.petatahId);
  const diff: DiffItem[] = temuan
    .sort((a, b) => b.bobot - a.bobot)
    .slice(0, 4)
    .map((d) => ({ kata_salah: d.kata_salah, saran_benar: d.saran_benar, alasan: d.alasan }));
  const breakdown: Breakdown = {
    etika_posisi: clamp(skor + (katoSalah ? -12 : 3)),
    kehalusan_diksi: clamp(skor - diff.length * 6),
    relevansi_filosofi: clamp(skor + (t.kunci === "terima-kasih" ? 4 : 2))
  };
  const balasanKasar = `Nak, tutur tu indak elok jo Mamak. Jan pakai kato gaul, 'den/awak/kau', atau makian ka urang tuo. Ulangi jo: "${t.saranEvaluasi}".`;

  return {
    kato_terdeteksi: terdeteksi,
    target_kato: "Kato Mandaki",
    status_etika: status,
    skor_total: skor,
    breakdown_skor: breakdown,
    diff_checker: diff,
    saran_kalimat_minang: t.saranEvaluasi,
    balasan_karakter: skor >= 80
      ? (body.contohBalasanBaik || "Alhamdulillah, sanang hati Mamak mandanganyo. Elok bana tutur sanak.")
      : skor >= 60
        ? (body.contohBalasanBuruk || "Iyo, samo-samo Nak. Tapi lain kali cubo mangecek labiah elok jo Mamak yo, pakai 'ambo' bukan 'den'.")
        : balasanKasar,
    petatah_petitih: p.teks,
    catatan: `Dinilai dengan kurasi khusus percakapan Mamak (Kato Mandaki).${!adaSapaan ? " Tidak ada sapaan hormat seperti 'Ampun Mamak'." : ""} Rekomendasi: ${t.saranEvaluasi}.`,
    sumber: "Kurasi Mamak + Mini-RAG (Kamus/ABS-SBK)",
    rujukan: SUMBER_RUJUKAN
  };
}

>>>>>>> master

function heuristik(body: Req): Evaluation {
  const n = normalize(body.pesan);
  const target = normalizeKatoName(body.target);
  const toks = new Set(n.split(" "));
  const has = (w: string) => (w.includes(" ") ? n.includes(w) : toks.has(w));
  const sopan = ["ampun","maaf","mohon","buliah","tarimo","kasih","tolong","yo","sanak","mak","mamak","uda","uni","apak","ambo","wak","rundiang","badao","elok","saketek","restu","maharok","insyaallah","mintuo","pak","buk"];
<<<<<<< HEAD
  const kasar = ["waang","kau","lu","bego","goblok","bodoh","sial","anjing","babi","bacot","sombong","terserah","woy"];
  const nSopan = sopan.filter(has).length;
  const nKasar = kasar.filter(has).length;

  let terdeteksi = target;
  if ((has("waang") || has("kau") || has("lu")) && (target === "Kato Mandaki" || target === "Kato Malereang")) terdeteksi = "Kato Mandata";
  if ((has("aden") || has("den")) && (target === "Kato Mandaki" || target === "Kato Malereang")) terdeteksi = "Kato Mandata";

  let skor = 68 + nSopan * 5 - nKasar * 15;
  if (n.length < 12) skor -= 10;
  if (target === "Kato Malereang" && (n.includes("rundiang") || n.includes("badao") || n.includes("eloknyo") || n.includes("wak ambo"))) skor += 8;
  if (target === "Kato Mandaki" && (has("ambo") || has("ampun") || has("mohon") || has("buliah"))) skor += 8;
  skor = clamp(skor);
  const status = skor >= 80 ? "Tepat" : skor >= 60 ? "Cukup Tepat" : "Kurang Tepat";

  const diff: DiffItem[] = [];
  const map: Record<string, [string, string]> = {
    waang: ["Mamak/sanak", "Panggilan 'waang/kau' kurang hormat untuk yang dituakan; pakai panggilan sesuai posisi."],
    kau: ["sanak", "Gunakan sapaan yang lebih hormat sesuai lawan bicara."],
    aden: ["ambo", "Gunakan 'ambo' saat merendah ke orang tua/mamak (Kato Mandaki)."],
    den: ["ambo", "Gunakan 'ambo' sebagai bentuk merendah diri."],
    lu: ["awak/sanak", "Kata ini kasar/tidak sesuai adat Minang."],
    woy: ["(sapaan hormat)", "Panggilan kasar; gunakan sapaan yang sopan."]
  };
  for (const [salah, [benar, alasan]] of Object.entries(map)) {
    if (has(salah) && diff.length < 4) diff.push({ kata_salah: salah, saran_benar: benar, alasan });
  }

  const rule = KATO_NAN_AMPEK.find((k) => k.name === target) || KATO_NAN_AMPEK[0];
  const p = pickPetatah(`${body.situasi} ${target}`);
=======
  const kasar = [...SAPAAN_KASAR, ...KELOMPOK_DIKSI.flatMap((g) => [...g.kata])];
  const nSopan = sopan.filter(has).length;
  const nKasar = kasar.filter(has).length;

  let temuan: Temuan[] = [];
  deteksiGrup(has, temuan);
  SAPAAN_KASAR.filter(has).forEach((kata) => {
    temuan.push({ kata_salah: kata, saran_benar: "Ampun Mamak", alasan: "Panggilan terlalu akrab/kasar untuk yang dituakan.", bobot: 35 });
  });
  temuan = rapikanTemuan(temuan);
  const diff: DiffItem[] = temuan
    .sort((a, b) => b.bobot - a.bobot)
    .slice(0, 4)
    .map((d) => ({ kata_salah: d.kata_salah, saran_benar: d.saran_benar, alasan: d.alasan }));

  const katoSalah = temuan.some((d) => d.bobot >= 12) || nKasar > 0;
  let terdeteksi = target;
  if (katoSalah && (target === "Kato Mandaki" || target === "Kato Malereng")) terdeteksi = "Kato Mandata";

  let skor = 68 + nSopan * 5 - nKasar * 15;
  if (n.length < 12) skor -= 10;
  if (target === "Kato Malereng" && (n.includes("rundiang") || n.includes("badao") || n.includes("eloknyo") || n.includes("wak ambo"))) skor += 8;
  if (target === "Kato Mandaki" && (has("ambo") || has("ampun") || has("mohon") || has("buliah"))) skor += 8;
  skor = clamp(skor);
  const status = statusDariSkor(skor);

  const rule = KATO_NAN_AMPEK.find((k) => k.name === target) || KATO_NAN_AMPEK[0];
  const p = pickPetatah(`${body.situasi} ${target}`);
  const rekomendasi = body.contohJawabanBaik || rule.contoh[0];
>>>>>>> master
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
<<<<<<< HEAD
    saran_kalimat_minang: body.contohJawabanBaik || rule.contoh[0],
    balasan_karakter: skor >= 80 ? (body.contohBalasanBaik || "Alhamdulillah, elok bana tutur sanak. Ambo tarimo jo sanang hati.") : (body.contohBalasanBuruk || "Cubo ulangi sakali lai yo, sanak. Bia labiah elok di raso."),
    petatah_petitih: p.teks,
    catatan: "Dinilai dengan mesin aturan lokal (tanpa koneksi AI). Makna & kosa kata merujuk ke kurasi Kamus/Adat.",
=======
    saran_kalimat_minang: rekomendasi,
    balasan_karakter: skor >= 80
      ? (body.contohBalasanBaik || "Alhamdulillah, elok bana tutur sanak. Ambo tarimo jo sanang hati.")
      : skor >= 60
        ? (body.contohBalasanBuruk || "Cubo ulangi sakali lai yo, sanak. Bia labiah elok di raso.")
        : `Cubo ulang jo tutur yang sopan yo, sanak. Rekomendasi: "${rekomendasi}".`,
    petatah_petitih: p.teks,
    catatan: "Dinilai dengan mesin aturan lokal (tanpa koneksi AI). Pola kasar/gaul terdeteksi otomatis; makna & kosa kata merujuk ke kurasi Kamus/Adat.",
>>>>>>> master
    sumber: "Aturan lokal + kurasi Kato Nan Ampek",
    rujukan: SUMBER_RUJUKAN
  };
}

<<<<<<< HEAD
=======

>>>>>>> master
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Req;
    if (!body.pesan?.trim()) return NextResponse.json({ error: "Pesan kosong" }, { status: 400 });
    const target = normalizeKatoName(body.target || "Kato Mandaki");

<<<<<<< HEAD
    const system = `Kamu adalah "KatoKito", evaluator etika tutur Minangkabau.
Nilai kalimat pengguna berdasarkan target Kato Nan Ampek dan konteks budaya Minang.

ATURAN:
1. Gunakan KONTEKS KURASI (Kamus Minangkabau-Indonesia Balai Bahasa Sumbar, KBBI, Kato Nan Ampek/petatah-petitih LKAAM-BAM). DILARANG mengarang petatah-petitih baru.
=======
    if (target === "Kato Mandaki" && isMamakLawan(body.lawanBicara)) {
      return NextResponse.json(mamakEvaluasi({ ...body, target }));
    }

    const system = `Kamu adalah "KatoLoka", evaluator etika tutur Minangkabau.
Nilai kalimat pengguna berdasarkan target Kato Nan Ampek dan konteks budaya Minang.

ATURAN:
1. Gunakan KONTEKS KURASI (Kamus Minangkabau-Indonesia Balai Bahasa Sumbar, KBBI, Kato Nan Ampek/petatah-petitih LKAAM-BAM, dan rujukan logat/gaya bahasa Minang "${SUMBER_LOGAT.judul}" — ${SUMBER_LOGAT.url}). DILARANG mengarang petatah-petitih baru.
>>>>>>> master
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
<<<<<<< HEAD
  "kato_terdeteksi":"Kato Mandaki|Kato Manurun|Kato Mandata|Kato Malereang",
=======
  "kato_terdeteksi":"Kato Mandaki|Kato Manurun|Kato Mandata|Kato Malereng",
>>>>>>> master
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
<<<<<<< HEAD
=======


>>>>>>> master
