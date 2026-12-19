import { NextRequest, NextResponse } from "next/server";
<<<<<<< HEAD
import { callGeminiJSON, pickPetatah, RAG_CONTEXT, normalize, PETATAH_PETITIH, SUMBER_RUJUKAN } from "@/lib/rag";
=======
import { callGeminiJSON, pickPetatah, RAG_CONTEXT, normalize, PETATAH_PETITIH, SUMBER_LOGAT, SUMBER_RUJUKAN } from "@/lib/rag";
>>>>>>> master

export const runtime = "nodejs";

type Req = { teks: string };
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
};

const normKata = (s: string) => normalize(s).replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();

function kataInti(s: string) {
  const stop = new Set(["di", "dek", "jo", "ka", "ko", "nan", "si", "ba", "yang", "dan", "dari", "lah", "se", "saketek", "ateh", "untuak", "bia", "supayo", "indak", "ndak"]);
<<<<<<< HEAD
  return new Set(normKata(s).split(" ").filter((k) => k.length > 2 && !stop.has(k)).map((k) => k.replace(/(an|nyo|lah)$/, "")));
=======
  return new Set(normKata(s).split(" ").map((k) => k.replace(/(an|nyo|lah)$/, "")).filter((k) => k.length > 2 && !stop.has(k)));
>>>>>>> master
}

function mirip(a: string, b: string) {
  const ka = kataInti(a); const kb = kataInti(b);
  if (!ka.size || !kb.size) return 0;
  let irisan = 0;
  for (const k of ka) if (kb.has(k) || [...kb].some((x) => x.startsWith(k.slice(0, 4)) || k.startsWith(x.slice(0, 4)))) irisan++;
  return irisan / Math.max(ka.size, kb.size);
}

function cocokKurasi(teks: string) {
  const n = normKata(teks);
  let best: { p: typeof PETATAH_PETITIH[number]; skor: number } | null = null;
  for (const p of PETATAH_PETITIH) {
    const np = normKata(p.teks);
    const skor = Math.max(mirip(teks, p.teks), n.includes(np.slice(0, 14)) || np.includes(n.slice(0, 14)) ? 0.9 : 0, n === np ? 1 : 0);
    if (!best || skor > best.skor) best = { p, skor };
  }
  return best && best.skor >= 0.34 ? best.p : null;
}

function canonical(teks: string, saran?: string): BedahOut | null {
  const p = cocokKurasi(teks);
  if (!p) return null;
  return {
    ungkapan_asli: teks,
    arti_harfiah: p.arti,
    makna_tersirat: p.makna,
<<<<<<< HEAD
    nuansa: p.konteks.includes("malereang") ? "Teguran halus / Sindiran sopan" : p.konteks.includes("nasihat") ? "Nasihat / Pengingat Adat" : "Pesan Adat / Pengingat",
=======
    nuansa: p.konteks.includes("malereng") ? "Teguran halus / Sindiran sopan" : p.konteks.includes("nasihat") ? "Nasihat / Pengingat Adat" : "Pesan Adat / Pengingat",
>>>>>>> master
    saran_respons: saran || "Baik Mak/Uda, tarimo kasih ateh pituahnyo. InsyaAllah akan ambo jago elok-elok.",
    sumber: "KURASI LOKAL (terkunci) / makna tidak diubah AI",
    rujukan_kurasi: p.teks,
    rujukan: [p.rujukan, ...SUMBER_RUJUKAN],
    status_kurasi: "cocok dengan petatah kurasi",
    penjelasan_makna: `Pituah ini mengajarkan: ${p.makna} Kiasan ini dipakai untuk mengingatkan dengan cara yang halus, agar pesan adat sampai tanpa menyinggung perasaan.`
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Req;
    if (!body.teks?.trim()) return NextResponse.json({ error: "Teks kosong" }, { status: 400 });

<<<<<<< HEAD
    const system = `Kamu adalah "KatoKito", Mamak Digital yang membantu generasi muda memahami kiasan/petatah-petitih Minangkabau.

ATURAN PALING PENTING:
1. JIKA ungkapan pengguna ADA di KONTEKS KURASI, kamu WAJIB memakai arti dan makna yang PERSIS sama dari kurasi. DILARANG mengubah, merangkai ulang, atau menambah makna.
2. Konteks kurasi disusun berdasarkan rujukan Kamus Minangkabau-Indonesia (Balai Bahasa Sumbar/Kemendikbudristek), KBBI, dan Kato Nan Ampek/petatah-petitih (LKAAM/BAM). Jangan mengarang petatah baru.
=======
    const system = `Kamu adalah "KatoLoka", Mamak Digital yang membantu generasi muda memahami kiasan/petatah-petitih Minangkabau.

ATURAN PALING PENTING:
1. JIKA ungkapan pengguna ADA di KONTEKS KURASI, kamu WAJIB memakai arti dan makna yang PERSIS sama dari kurasi. DILARANG mengubah, merangkai ulang, atau menambah makna.
2. Konteks kurasi disusun berdasarkan rujukan Kamus Minangkabau-Indonesia (Balai Bahasa Sumbar/Kemendikbudristek), KBBI, Kato Nan Ampek/petatah-petitih (LKAAM/BAM), dan rujukan logat/gaya bahasa Minang "${SUMBER_LOGAT.judul}" — ${SUMBER_LOGAT.url}. Jangan mengarang petatah baru.
>>>>>>> master
3. arti_harfiah = apa yang tertulis. makna_tersirat = pesan sebenarnya. nuansa singkat.
4. saran_respons: 1 kalimat Minang halus dengan 'ambo' dan sapaan hormat.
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
  "penjelasan_makna": "..."
}`;

    const prompt = `Ungkapan/pesan yang perlu dibedah:\n"${body.teks}"\n\nBedah sesuai aturan. Jika ada di kurasi, salin maknanya persis.`;
    const out = (await callGeminiJSON(system, prompt)) as BedahOut | null;
    const tetapan = canonical(body.teks, out?.saran_respons);
    if (tetapan) return NextResponse.json(tetapan);

    if (out && out.makna_tersirat && out.saran_respons) {
      out.ungkapan_asli = body.teks;
      out.sumber = out.sumber || "Gemini Flash (di luar kurasi)";
      out.rujukan = SUMBER_RUJUKAN;
      out.status_kurasi = "di luar daftar kurasi (perkiraan hati-hati)";
      out.penjelasan_makna = out.penjelasan_makna || `Makna pituah ini: ${out.makna_tersirat} Gunakan penjelasan ini sebagai pegangan awal; validasi adat tetap pada Niniak Mamak & LKAAM.`;
      return NextResponse.json(out);
    }

    const p = pickPetatah(body.teks);
    return NextResponse.json({
      ungkapan_asli: body.teks,
      arti_harfiah: p.arti,
      makna_tersirat: p.makna,
      nuansa: "Pesan Adat / Pengingat",
      saran_respons: "Baik Mak/Uda, tarimo kasih ateh pituahnyo. InsyaAllah akan ambo jago elok-elok.",
      sumber: "Aturan kurasi lokal + Mini-RAG",
      rujukan_kurasi: p.teks,
      rujukan: [p.rujukan, ...SUMBER_RUJUKAN],
      status_kurasi: "di luar daftar - makna diperkirakan dari kiasan terdekat",
      penjelasan_makna: `Makna pituah ini: ${p.makna} Karena ungkapan tidak ada di daftar kurasi, perlakukan penjelasan ini sebagai perkiraan; validasi adat tetap pada Niniak Mamak & LKAAM.`
    });
  } catch {
    return NextResponse.json({ error: "Gagal membedah" }, { status: 500 });
  }
}
<<<<<<< HEAD
=======

>>>>>>> master
