import { NextRequest, NextResponse } from "next/server";
import { callGeminiJSON, callGeminiJSONWithSearch, RAG_CONTEXT, normalize, PETATAH_PETITIH, PETATAH_PEMULA } from "@/lib/rag";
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

function catatanPencarian(error?: string) {
  if (error === "missing_key") return "Pencarian AI belum aktif karena GEMINI_API_KEY belum tersedia. Makna tetap tidak ditebak.";
  if (error === "limit") return "Pencarian Gemini ditolak oleh batas kuota atau billing. Makna tetap tidak ditebak.";
  if (error === "model") return "Model Gemini tidak tersedia atau tidak mendukung permintaan pencarian. Makna tetap tidak ditebak.";
  if (error === "network") return "Pencarian Gemini gagal tersambung. Makna tetap tidak ditebak.";
  if (error) return "Pencarian Gemini gagal. Makna tetap tidak ditebak.";
  return "Pencarian web tidak menghasilkan rujukan yang dapat dikutip. Makna tetap tidak ditebak.";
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

    const system = `Kamu membantu pelajar memahami ungkapan Minangkabau yang belum ditemukan di kurasi lokal. Gunakan alat Google Search untuk mencari sumber yang secara langsung membahas ungkapan yang sama atau variasi ejaannya. Utamakan kamus, publikasi pemerintah/universitas, karya adat yang dapat diperiksa, atau sumber budaya dengan penulis dan rujukan jelas. Jangan menyimpulkan makna adat hanya dari terjemahan kata per kata atau kemiripan bunyi. Jika sumber tidak cukup, nyatakan belum dapat dipastikan. Bedakan arti harfiah dari makna kiasan, jelaskan variasi/konteks bila sumber menyebutkannya, dan jangan mengarang asal-usul. Keluarkan JSON valid dengan field arti_harfiah, makna_tersirat, nuansa, penjelasan_makna, makna_kiasan, nuansa_positif, nuansa_perlu_diperhatikan, contoh_penggunaan, dan saran_respons. Data kurasi lokal untuk pembanding:\n${RAG_CONTEXT}`;
    const prompt = `Cari ungkapan Minangkabau berikut secara persis dan variasi ejaannya: "${body.teks.trim().slice(0, 300)}".
Konteks saat didengar: ${konteks || "tidak diberikan"}.

Berikan penjelasan sederhana untuk pelajar. Jangan gunakan sumber yang hanya memuat susunan kata serupa jika tidak menerangkan ungkapan ini. Contoh penggunaan harus diberi label ilustratif. Jika sumber berbeda pendapat, jelaskan perbedaannya dan jangan memilih satu arti sebagai fakta pasti.`;
    const grounded = await callGeminiJSONWithSearch(system, prompt);
    const found = grounded.value as Partial<BedahOut> | null;
    if (grounded.sources.length && found && typeof found.arti_harfiah === "string" && typeof found.makna_tersirat === "string") {
      return NextResponse.json({
        ungkapan_asli: body.teks,
        arti_harfiah: found.arti_harfiah,
        makna_tersirat: found.makna_tersirat,
        nuansa: typeof found.nuansa === "string" ? found.nuansa : "Penjelasan sementara dari sumber web",
        saran_respons: typeof found.saran_respons === "string" ? found.saran_respons : "Tarimo kasih ateh pituahnyo. Buliah dijalehkan lai konteksnyo?",
        sumber: "Gemini + Google Search; hasil web belum ditinjau kurator atau penutur",
        rujukan: grounded.sources,
        status_kurasi: "ditemukan melalui pencarian web · belum tervalidasi",
        penjelasan_makna: `${typeof found.penjelasan_makna === "string" ? found.penjelasan_makna : found.makna_tersirat} Penjelasan ini dirangkum AI dari sumber yang ditautkan dan belum disahkan penutur Minang.`,
        makna_kiasan: Array.isArray(found.makna_kiasan) ? found.makna_kiasan.filter((item): item is string => typeof item === "string").slice(0, 4) : undefined,
        nuansa_positif: typeof found.nuansa_positif === "string" ? found.nuansa_positif : undefined,
        nuansa_perlu_diperhatikan: typeof found.nuansa_perlu_diperhatikan === "string" ? found.nuansa_perlu_diperhatikan : undefined,
        contoh_penggunaan: Array.isArray(found.contoh_penggunaan) ? found.contoh_penggunaan.filter((item): item is string => typeof item === "string").slice(0, 3) : undefined,
        konteks_pengguna: konteks
      } satisfies BedahOut);
    }

    return NextResponse.json({
      ungkapan_asli: body.teks,
      arti_harfiah: "Belum dapat dipastikan dari rujukan lokal yang tersedia.",
      makna_tersirat: "Ungkapan ini belum cocok dengan petatah-petitih yang ada di kurasi, jadi maknanya tidak ditebak.",
      nuansa: "Belum terverifikasi",
      saran_respons: "Maaf, ambo alun paham maksud kato tu. Buliah dijalehkan saketek?",
      sumber: "Fallback lokal: ungkapan belum ditemukan; pencarian web tidak memberi jawaban bersumber",
      rujukan: [],
      status_kurasi: "belum ditemukan; tidak ditafsirkan",
      konteks_pengguna: konteks,
      penjelasan_makna: `Ungkapan ini belum ditemukan dalam data kurasi lokal. ${catatanPencarian(grounded.error)} Minta penutur atau kurator memeriksa ungkapan dan rujukannya sebelum maknanya dimasukkan ke kurasi.`
    });
  } catch {
    return NextResponse.json({ error: "Gagal membedah" }, { status: 500 });
  }
}

