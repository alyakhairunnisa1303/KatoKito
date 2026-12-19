import { NextRequest, NextResponse } from "next/server";
import { callGeminiJSON, RAG_CONTEXT, normalize, PETATAH_PETITIH, PETATAH_PEMULA } from "@/lib/rag";
import { deescalationReply, detectAbusiveLanguage, SUMBER_BAHASA_KASAR } from "@/lib/speech-safety";

export const runtime = "nodejs";

type Req = { teks: string; konteks?: string };
type BedahOut = {
  ungkapan_asli: string;
  arti_harfiah: string;
  makna_tersirat: string;
  nuansa: string;
  saran_respons: string;
  sumber?: string;
  rujukan_kurasi?: string;
  rujukan?: string[];
  status_kurasi?: string;
  penjelasan_makna?: string;
  makna_kiasan?: string[];
  nuansa_positif?: string;
  nuansa_perlu_diperhatikan?: string;
  contoh_penggunaan?: string[];
  konteks_pengguna?: string;
};

const normKata = (s: string) => normalize(s).replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();

function kataInti(s: string) {
  const stop = new Set(["di", "dek", "jo", "ka", "ko", "nan", "si", "ba", "yang", "dan", "dari", "lah", "se", "saketek", "ateh", "untuak", "bia", "supayo", "indak", "ndak"]);
  return new Set(normKata(s).split(" ").map((k) => k.replace(/(an|nyo|lah)$/, "")).filter((k) => k.length > 2 && !stop.has(k)));
}

function mirip(a: string, b: string) {
  const ka = kataInti(a); const kb = kataInti(b);
  if (!ka.size || !kb.size) return 0;
  let irisan = 0;
  for (const k of ka) if (kb.has(k)) irisan++;
  return irisan / (ka.size + kb.size - irisan);
}

function cocokKurasi(teks: string) {
  const n = normKata(teks);
  let best: { p: typeof PETATAH_PETITIH[number]; skor: number } | null = null;
  for (const p of PETATAH_PETITIH) {
    const np = normKata(p.teks);
    const aliasCocok = p.variasi?.some((variasi) => n === normKata(variasi)) ? 1 : 0;
    const skor = Math.max(mirip(teks, p.teks), n === np ? 1 : 0, aliasCocok);
    if (!best || skor > best.skor) best = { p, skor };
  }
  return best && best.skor >= 0.72 ? best.p : null;
}

function canonical(teks: string, konteks?: string): BedahOut | null {
  const p = cocokKurasi(teks);
  if (!p) return null;
  const belajar = PETATAH_PEMULA[p.id];
  return {
    ungkapan_asli: teks,
    arti_harfiah: p.arti,
    makna_tersirat: p.makna,
    nuansa: p.konteks.includes("malereng") ? "Teguran halus / Sindiran sopan" : p.konteks.includes("nasihat") ? "Nasihat / Pengingat Adat" : "Pesan Adat / Pengingat",
    saran_respons: "Baik Mak/Uda, tarimo kasih ateh pituahnyo. InsyaAllah akan ambo jago elok-elok.",
    sumber: belajar ? "Kurasi lokal terkunci; rujukan langsung tersedia" : "Kurasi lokal; rujukan langsung belum ditautkan",
    rujukan_kurasi: p.teks,
    rujukan: belajar
      ? [belajar.rujukan, belajar.url, ...(belajar.rujukan_tambahan || []).flatMap((item) => [item.rujukan, item.url])]
      : [],
    status_kurasi: "cocok dengan petatah kurasi",
    penjelasan_makna: belajar?.penjelasan || `Maksud sederhananya: ${p.makna} Ungkapan ini berasal dari kumpulan pepatah Minangkabau; penggunaan dan nuansanya bisa berbeda menurut konteks serta daerah.`,
    makna_kiasan: belajar?.makna_kiasan,
    nuansa_positif: belajar?.nuansa_positif,
    nuansa_perlu_diperhatikan: belajar?.nuansa_perlu_diperhatikan,
    contoh_penggunaan: belajar?.contoh_penggunaan,
    konteks_pengguna: konteks?.trim().slice(0, 500) || undefined
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Req;
    if (!body.teks?.trim()) return NextResponse.json({ error: "Teks kosong" }, { status: 400 });
    const konteks = body.konteks?.trim().slice(0, 500);

    if (detectAbusiveLanguage(body.teks).length) {
      const reply = deescalationReply("Kato Mandata");
      return NextResponse.json({
        ungkapan_asli: body.teks,
        arti_harfiah: "Tuturan ini memuat kata yang dapat dipakai sebagai makian; ini bukan penetapan makna adat.",
        makna_tersirat: "Tuturan berpotensi menghina atau melukai. Niat penutur tetap bergantung pada hubungan, nada, dan situasi.",
        nuansa: "Kasar atau berpotensi menyinggung; konteks perlu diperhatikan.",
        saran_respons: reply.ringkas,
        sumber: "Pemeriksaan tutur lokal; bukan tafsir petatah-petitih",
        rujukan: SUMBER_BAHASA_KASAR,
        status_kurasi: "terdeteksi sebagai bahasa kasar, bukan petatah kurasi",
        penjelasan_makna: `Balasan yang bisa dipakai: “${reply.artiRingkas}” Jangan membalas makian; jika suasana memanas, hentikan percakapan dan cari bantuan orang tepercaya.`,
        konteks_pengguna: konteks
      } satisfies BedahOut);
    }

    const tetapan = canonical(body.teks, konteks);
    if (tetapan && !konteks) return NextResponse.json(tetapan);

    if (tetapan) {
      if (konteks) {
        const system = `Kamu membantu pelajar memahami petatah Minangkabau berdasarkan data kurasi berikut. Makna yang dikurasi adalah sumber kebenaran; jangan menambah arti, asal-usul, atau fakta adat. Jelaskan hanya hubungan makna kurasi dengan konteks pengguna. Jika hubungannya tidak jelas, katakan demikian. Keluarkan JSON valid dengan field penjelasan_makna.\n\n${RAG_CONTEXT}`;
        const prompt = `Ungkapan: ${tetapan.ungkapan_asli}\nArti harfiah kurasi: ${tetapan.arti_harfiah}\nMakna kurasi: ${tetapan.makna_tersirat}\nKonteks pengguna: ${konteks}\n\nJelaskan dengan sederhana bagaimana makna kurasi mungkin berkaitan dengan konteks ini. Jangan membuat klaim baru.`;
        const generated = await callGeminiJSON(system, prompt) as { penjelasan_makna?: string } | null;
        if (generated?.penjelasan_makna) {
          tetapan.penjelasan_makna = `${tetapan.penjelasan_makna} Penerapan konteks oleh AI (tanpa pencarian web): ${generated.penjelasan_makna}`;
          tetapan.sumber = "Kurasi lokal + AI menerapkan makna kurasi; tanpa pencarian web";
        } else {
          tetapan.penjelasan_makna = `${tetapan.penjelasan_makna} Konteks dicatat, tetapi penerapannya belum dapat dijelaskan dari data kurasi.`;
        }
      }
      return NextResponse.json(tetapan);
    }

    return NextResponse.json({
      ungkapan_asli: body.teks,
      arti_harfiah: "Belum dapat dipastikan dari rujukan lokal yang tersedia.",
      makna_tersirat: "Ungkapan ini belum cocok dengan petatah-petitih yang ada di kurasi, jadi maknanya tidak ditebak.",
      nuansa: "Belum terverifikasi",
      saran_respons: "Maaf, ambo alun paham maksud kato tu. Buliah dijalehkan saketek?",
      sumber: "Kurasi lokal: ungkapan belum ditemukan; tanpa pencarian web",
      rujukan: [],
      status_kurasi: "belum ditemukan; tidak ditafsirkan",
      konteks_pengguna: konteks,
      penjelasan_makna: "Ungkapan ini belum ditemukan dalam data kurasi lokal. Sistem tidak memakai pencarian web atau menebak makna dari pengetahuan model saja. Tambahkan rujukan terbuka yang dapat diperiksa atau tunggu sampai ungkapan ini masuk kurasi."
    });
  } catch {
    return NextResponse.json({ error: "Gagal membedah" }, { status: 500 });
  }
}

