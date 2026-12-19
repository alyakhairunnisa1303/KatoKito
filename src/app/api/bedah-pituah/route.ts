import { NextRequest, NextResponse } from "next/server";
import { callGeminiJSONWithSearch, RAG_CONTEXT, normalize, PETATAH_PETITIH, PETATAH_PEMULA, SUMBER_LOGAT, SUMBER_RUJUKAN } from "@/lib/rag";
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
    sumber: "KURASI LOKAL (terkunci) / makna tidak diubah AI",
    rujukan_kurasi: p.teks,
    rujukan: belajar
      ? [belajar.rujukan, belajar.url, ...(belajar.rujukan_tambahan || []).flatMap((item) => [item.rujukan, item.url]), ...SUMBER_RUJUKAN]
      : [p.rujukan, "Kamus Pepatah Minangkabau, FBS Universitas Negeri Padang (portal pencarian; cocokkan variasi ungkapan)", "https://pepatahminang.fbs.unp.ac.id/search", ...SUMBER_RUJUKAN],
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
        rujukan: [...SUMBER_RUJUKAN, ...SUMBER_BAHASA_KASAR],
        status_kurasi: "terdeteksi sebagai bahasa kasar, bukan petatah kurasi",
        penjelasan_makna: `Balasan yang bisa dipakai: “${reply.artiRingkas}” Jangan membalas makian; jika suasana memanas, hentikan percakapan dan cari bantuan orang tepercaya.`,
        konteks_pengguna: konteks
      } satisfies BedahOut);
    }

    const tetapan = canonical(body.teks, konteks);
    if (tetapan && !konteks) return NextResponse.json(tetapan);

    const system = `Kamu adalah "KatoLoka", Mamak Digital yang membantu generasi muda memahami kiasan/petatah-petitih Minangkabau.

ATURAN PALING PENTING:
1. Jika ungkapan cocok dengan kurasi lokal, makna kurasi adalah acuan tetap; cari hanya penerapan kontekstualnya. Jika tidak cocok, cari ungkapan persis dan variasi ejaan melalui Google Search; dahulukan repositori pemerintah, perguruan tinggi, kamus, atau sumber budaya yang jelas.
2. Jangan mengarang arti, asal-usul, atau adat pemakaiannya. Bedakan arti harfiah dari makna kiasan dan jelaskan bila ada variasi tafsir.
3. Jika pencarian tidak menemukan rujukan yang benar-benar membahas ungkapan ini, isi semua tafsir dengan status belum terverifikasi.
4. Beri penjelasan sederhana untuk pelajar. Saran respons harus sopan, netral, dan tidak mengklaim adat yang tidak ditemukan sumbernya.
5. Keluarkan HANYA JSON valid.

KONTEKS KURASI (sumber kebenaran):
${RAG_CONTEXT}

FORMAT JSON:
{
  "ungkapan_asli": "...",
  "arti_harfiah": "...",
  "makna_tersirat": "...",
  "nuansa": "...",
  "saran_respons": "...",
  "penjelasan_makna": "...",
  "makna_kiasan": ["..."],
  "nuansa_positif": "...",
  "nuansa_perlu_diperhatikan": "...",
  "contoh_penggunaan": ["..."]
}`;

    const prompt = `Cari di web ungkapan/pesan Minangkabau ini, termasuk variasi ejaan yang wajar: "${body.teks}". Konteks ketika ungkapan didengar: ${konteks || "tidak diberikan"}. Gunakan hasil pencarian yang secara langsung mendukung tafsir, bukan hanya menyebut kata yang sama. Jelaskan sederhana untuk remaja/pemula. Bila konteks diberikan, jelaskan bagaimana makna ungkapan mungkin diterapkan di situasi itu, dan pisahkan tafsir bersumber dari dugaan. Beri 1-3 makna kiasan, nuansa positif dan kemungkinan nuansa bila dipakai berlebihan (jika memang relevan; jangan dipaksakan), serta 1-2 contoh penggunaan buatan yang jelas ditandai sebagai contoh. Jangan mengklaim contoh sebagai kutipan sumber. Jika sumber tidak cukup, katakan belum terverifikasi dan jangan isi tafsir spekulatif.\n\nKeluarkan JSON dengan field ungkapan_asli, arti_harfiah, makna_tersirat, makna_kiasan (array), nuansa, nuansa_positif, nuansa_perlu_diperhatikan, contoh_penggunaan (array), saran_respons, penjelasan_makna.`;
    const grounded = await callGeminiJSONWithSearch(system, prompt);
    const out = grounded?.value as BedahOut | null | undefined;

    if (tetapan) {
      if (out?.penjelasan_makna && grounded?.sources.length) {
        tetapan.penjelasan_makna = `${tetapan.penjelasan_makna} Dalam konteks yang kamu ceritakan: ${out.penjelasan_makna}`;
        tetapan.rujukan = [...new Set([...(grounded.sources || []), ...(tetapan.rujukan || [])])];
        tetapan.sumber = "Kurasi lokal + penerapan konteks dari AI dengan rujukan web";
      } else {
        tetapan.penjelasan_makna = `${tetapan.penjelasan_makna} Konteks sudah dicatat, tetapi penerapan khususnya belum dapat dipastikan dari sumber tambahan.`;
      }
      return NextResponse.json(tetapan);
    }

    if (out && out.makna_tersirat && out.saran_respons && grounded?.sources.length) {
      out.ungkapan_asli = body.teks;
      out.konteks_pengguna = konteks;
      out.sumber = "AI mencari web; belum masuk kurasi lokal";
      out.rujukan = grounded.sources;
      out.status_kurasi = "ditemukan lewat pencarian web; perlu verifikasi penutur setempat";
      out.penjelasan_makna = `${out.penjelasan_makna || "Penjelasan sementara berdasarkan sumber web."} Tafsir di luar kurasi ini bersifat sementara; variasi makna bisa berbeda menurut daerah dan konteks.`;
      return NextResponse.json(out);
    }

    return NextResponse.json({
      ungkapan_asli: body.teks,
      arti_harfiah: "Belum dapat dipastikan dari rujukan lokal yang tersedia.",
      makna_tersirat: "Ungkapan ini belum cocok dengan petatah-petitih yang ada di kurasi, jadi maknanya tidak ditebak.",
      nuansa: "Belum terverifikasi",
      saran_respons: "Maaf, ambo alun paham maksud kato tu. Buliah dijalehkan saketek?",
      sumber: grounded?.error === "quota" ? "Kuota Gemini habis; makna tidak ditebak" : grounded?.error === "missing_key" ? "Pencarian AI belum dikonfigurasi; makna tidak ditebak" : "Pencarian AI tidak mengembalikan rujukan yang cukup untuk memastikan makna",
      rujukan: [],
      status_kurasi: "belum ditemukan; tidak ditafsirkan",
      konteks_pengguna: konteks,
      penjelasan_makna: grounded?.error === "quota"
        ? "Kuota Gemini untuk saat ini habis, jadi sistem beralih ke mode lokal. Makna tidak ditebak; coba lagi setelah kuota tersedia."
        : grounded?.error === "missing_key"
          ? "Pencarian web AI belum dikonfigurasi. Tambahkan GEMINI_API_KEY untuk mengaktifkannya; sementara itu sistem memakai kurasi lokal dan tidak menebak makna."
          : "Belum ada sumber web yang berhasil mendukung tafsir yang cukup meyakinkan. Periksa ejaan dan konteks, atau tambahkan rujukan/pituah lengkap; sistem tidak akan mengarang makna."
    });
  } catch {
    return NextResponse.json({ error: "Gagal membedah" }, { status: 500 });
  }
}

