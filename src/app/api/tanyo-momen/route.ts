import { NextRequest, NextResponse } from "next/server";
import { callGeminiJSON, guessKato, pickPetatah, RAG_CONTEXT, validPetatah, KATO_NAN_AMPEK, normalize, normalizeKatoName, findKosakata, SUMBER_RUJUKAN, getMamakTemplate, isMamakLawan, getPetatahById } from "@/lib/rag";
import type { MamakTemplate } from "@/lib/rag";

export const runtime = "nodejs";

type Req = { situasi: string; lawanBicara: string; saluran: string; level?: "pemula" | "fasih" };

type TanyoOut = {
  target_kato: string;
  alasan_kato: string;
  opsi_kalimat: { tipe: string; teks_minang: string; fonetik_baca?: string; arti_indonesia: string }[];
  kosakata_kunci: { kata: string; arti: string; catatan: string }[];
  do_dont: { lakukan: string[]; hindari: string[] };
  petatah_petitih: { teks: string; makna: string };
  rujukan?: string[];
  sumber?: string;
};

function fonetikSimple(teks: string) {
  return teks
    .replace(/nyo\b/gi, "nyo")
    .replace(/ng/g, "ng")
    .replace(/c/g, "c")
    .replace(/k\b/gi, "k'")
    .replace(/\s+/g, " ")
    .trim();
}

function mamakHasil(body: Req, t: MamakTemplate): TanyoOut {
  const rule = KATO_NAN_AMPEK[0];
  const p = getPetatahById(t.petatahId);
  return {
    target_kato: "Kato Mandaki",
    alasan_kato: `Lawan bicara "${body.lawanBicara}" menuntut Kato Mandaki: ${rule.ciri}`,
    opsi_kalimat: [
      { tipe: "Ringkas (Chat WA)", teks_minang: t.ringkas, fonetik_baca: t.fonetikRingkas, arti_indonesia: t.artiRingkas },
      { tipe: "Halus (Lisan)", teks_minang: t.halus, fonetik_baca: t.fonetikHalus, arti_indonesia: t.artiHalus }
    ],
    kosakata_kunci: t.kosakata.map((k) => ({ kata: k.kata, arti: k.arti, catatan: k.catatan })),
    do_dont: { lakukan: t.lakukan, hindari: t.hindari },
    petatah_petitih: { teks: p.teks, makna: p.makna },
    rujukan: SUMBER_RUJUKAN,
    sumber: "Kurasi Mamak (Kamus/ABS-SBK) + Mini-RAG"
  };
}


function fallback(body: Req): TanyoOut {
  const target = guessKato(body.lawanBicara);
  const rule = KATO_NAN_AMPEK.find((k) => k.name === target) || KATO_NAN_AMPEK[0];
  const p = pickPetatah(`${body.situasi} ${body.lawanBicara}`);
  const s = normalize(body.situasi);

  let ringkas = `Ampun ${body.lawanBicara || "Mak"}, ambo nio manyampaikan maksud ambo jo elok.`;
  let halus = `Ampun ${body.lawanBicara || "Mak"}, sabalun jo sasudahnyo ambo mintak maaf. Baa kok ambo manyampaikan maksud ambo ko jo elok?`;
  let artiRingkas = `Mohon ${body.lawanBicara || "Mak"}, saya ingin menyampaikan maksud saya dengan baik.`;
  let artiHalus = `Mohon ${body.lawanBicara || "Mak"}, sebelumnya dan sesudahnya saya minta maaf. Bagaimana kalau saya menyampaikan maksud saya ini dengan baik?`;

  if (s.includes("terima kasih") || s.includes("tarimo kasih") || s.includes("makasi")) {
    ringkas = "Tarimo kasih banyak yo Mak ateh bantuan Mamak ka ambo.";
    halus = "Ampun Mak, sabalun jo sasudahnyo ambo ucapkan tarimo kasih nan indak tahinggo ateh bantuan Mamak ka ambo.";
    artiRingkas = "Terima kasih banyak ya Mak atas bantuan Mamak kepada saya.";
    artiHalus = "Mohon maaf Mak, sebelumnya dan sesudahnya saya ucapkan terima kasih tak terhingga atas bantuan Mamak kepada saya.";
  } else if (s.includes("maaf") || s.includes("minta maaf")) {
    ringkas = "Ampun Mak, ambo mintak maaf ateh kalakuan ambo tadi.";
    halus = "Ampun Mak, barek hati ambo manyampaikan ko. Ambo mintak maaf nan sabana-bana ateh kalakuan ambo tadi, mudah-mudahan Mak berkenan maafkan ambo.";
    artiRingkas = "Mohon maaf Mak, saya minta maaf atas perbuatan saya tadi.";
    artiHalus = "Mohon maaf Mak, dengan berat hati saya menyampaikan ini. Saya minta maaf sungguh-sungguh atas perbuatan saya tadi, semoga Mak berkenan memaafkan saya.";
  } else if (s.includes("menolak") || s.includes("tolak")) {
    ringkas = "Mohon Mak, ambo hargoi bana ajakannyo. Tapi kali ko ambo alun bisa ikuik dulu.";
    halus = "Ampun Mak, tarimo kasih alah diajak. Ambo hargoi bana, cuma kali ko ambo alun bisa ikuik. Mudah-mudahan lain wakatu ambo bisa basamo.";
    artiRingkas = "Mohon Mak, saya sangat menghargai ajakannya. Tapi kali ini saya belum bisa ikut dulu.";
    artiHalus = "Mohon maaf Mak, terima kasih sudah diajak. Saya sangat menghargai, namun kali ini saya belum bisa ikut. Semoga lain waktu saya bisa bersama.";
  } else if (s.includes("padanan") || s.includes("gaul")) {
    ringkas = "Mak, bantu ambo carian kato Minang nan sopan untuak mangecek ko.";
    halus = "Ampun Mak, ambo nio baraja mangecek Minang nan elok. Buliah Mak tunjuakan kato nan labiah sopan?";
    artiRingkas = "Mak, bantu saya carikan kata Minang yang sopan untuk mengatakan ini.";
    artiHalus = "Mohon Mak, saya ingin belajar berbicara Minang yang baik. Bolehkah Mak tunjukkan kata yang lebih sopan?";
  } else if (s.includes("lapau") || s.includes("makan") || s.includes("pesan") || s.includes("wisatawan")) {
    ringkas = "Uni, buliah ambo pesan nasi jo samba lado saketek? Tarimo kasih yo.";
    halus = "Ampun Uni, buliah ambo mintak tolong pesan nasi jo gulai ayam ciek? Tarimo kasih banyak sabalunnyo yo.";
    artiRingkas = "Kak, boleh saya pesan nasi dengan sambal lado sedikit? Terima kasih ya.";
    artiHalus = "Permisi Kak, boleh saya minta tolong pesan nasi dengan gulai ayam satu? Terima kasih banyak sebelumnya ya.";
  }

  const kosa = findKosakata(`${ringkas} ${halus}`);
  const kosakata_kunci = (kosa.length ? kosa : [
    { kata: "ambo", arti: "saya (halus/merendah)", catatan: "Dipakai saat mandaki/malereng, bukan 'awak/den'." },
    { kata: "buliah", arti: "boleh/minta izin", catatan: "Penanda sopan saat meminta atau menyampaikan." },
    { kata: "mohon/ampun", arti: "permisi/maaf hormat", catatan: "Pembuka tutur hormat ke yang dituakan." }
  ]).slice(0, 5).map((k) => ({ kata: k.kata, arti: k.arti, catatan: k.catatan }));

  return {
    target_kato: target,
    alasan_kato: `Lawan bicara "${body.lawanBicara}" menuntut ${target}: ${rule.ciri}`,
    opsi_kalimat: [
      { tipe: "Ringkas (Chat WA)", teks_minang: ringkas, fonetik_baca: fonetikSimple(ringkas), arti_indonesia: artiRingkas },
      { tipe: "Halus (Lisan)", teks_minang: halus, fonetik_baca: fonetikSimple(halus), arti_indonesia: artiHalus }
    ],
    kosakata_kunci,
    do_dont: {
      lakukan: rule.contoh.slice(0, 2),
      hindari: rule.hindari.slice(0, 3)
    },
    petatah_petitih: { teks: p.teks, makna: p.makna },
    rujukan: SUMBER_RUJUKAN,
    sumber: "Aturan kurasi lokal + Mini-RAG (Kamus/ABS-SBK)"
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Req;
    if (!body.situasi?.trim()) return NextResponse.json({ error: "Situasi kosong" }, { status: 400 });
    const level = body.level === "fasih" ? "fasih" : "pemula";

    if (guessKato(body.lawanBicara) === "Kato Mandaki" && isMamakLawan(body.lawanBicara)) {
      return NextResponse.json(mamakHasil(body, getMamakTemplate(body.situasi)));
    }

    const system = `Kamu adalah "KatoLoka", asisten etika tutur Minangkabau (Mamak Digital).
Tugas: hasilkan kalimat Minang yang sopan sesuai Kato Nan Ampek untuk situasi nyata pengguna (fokus: anak muda & perantau; wisatawan sebagai bonus).

ATURAN WAJIB:
1. Gunakan HANYA pengetahuan dari KONTEKS KURASI (disusun dari rujukan Kamus Minangkabau-Indonesia Balai Bahasa Sumbar, KBBI, dan Kato Nan Ampek/petatah-petitih LKAAM-BAM). DILARANG mengarang petatah-petitih baru.
2. Bahasa Minang harus natural (bukan terjemahan kaku). Pakai partikel wajar: yo, lah, kok, se, ndak/indak, alah, ka, di, untuak.
3. Pilih target_kato sesuai lawan bicara: orang tua/mamak/tetua/guru -> Kato Mandaki; adik/anak -> Kato Manurun; kawan sebaya -> Kato Mandata; mertua/besan/sumando/penghulu -> Kato Malereng.
4. Beri 2 opsi: "Ringkas (Chat WA)" (singkat, tetap sopan) dan "Halus (Lisan)" (lebih lengkap, sangat hormat).
5. Setiap opsi WAJIB punya "fonetik_baca" (cara baca sederhana untuk pemula, pisah suku kata natural, pertahankan ejaan Minang tapi mudah dibaca).
6. kosakata_kunci 3-5 item: kata Minang penting dari kalimatmu, dengan arti dan catatan etika pakainya (makna sesuai kamus/kurasi).
7. do_dont: 2 lakukan, 2-3 hindari (singkat, spesifik untuk situasi ini).
8. petatah_petitih.teks HARUS persis salah satu dari daftar kurasi.
9. Keluarkan HANYA JSON valid.

KONTEKS KURASI:
${RAG_CONTEXT}

FORMAT JSON:
{
  "target_kato": "Kato Mandaki|Kato Manurun|Kato Mandata|Kato Malereng",
  "alasan_kato": "alasan singkat kenapa kato ini dipakai",
  "opsi_kalimat": [
    {"tipe":"Ringkas (Chat WA)","teks_minang":"...","fonetik_baca":"...","arti_indonesia":"..."},
    {"tipe":"Halus (Lisan)","teks_minang":"...","fonetik_baca":"...","arti_indonesia":"..."}
  ],
  "kosakata_kunci": [{"kata":"...","arti":"...","catatan":"..."}],
  "do_dont": {"lakukan":["...","..."],"hindari":["...","..."]},
  "petatah_petitih": {"teks":"(persis dari kurasi)","makna":"..."}
}`;

    const prompt = `Situasi: ${body.situasi}\nLawan bicara: ${body.lawanBicara}\nSaluran: ${body.saluran}\nMode pengguna: ${level}\n\nBuat respons JSON.`;
    const out = (await callGeminiJSON(system, prompt)) as TanyoOut | null;

    if (out && Array.isArray(out.opsi_kalimat) && out.opsi_kalimat.length >= 2) {
      out.target_kato = normalizeKatoName(out.target_kato || guessKato(body.lawanBicara));
      out.opsi_kalimat = out.opsi_kalimat.slice(0, 2).map((o) => ({
        tipe: o.tipe,
        teks_minang: o.teks_minang,
        fonetik_baca: o.fonetik_baca || fonetikSimple(o.teks_minang || ""),
        arti_indonesia: o.arti_indonesia
      }));
      out.petatah_petitih = {
        teks: validPetatah(out.petatah_petitih?.teks || "", `${body.situasi} ${body.lawanBicara} ${out.target_kato}`),
        makna: out.petatah_petitih?.makna || pickPetatah(body.situasi).makna
      };
      const fromText = findKosakata(out.opsi_kalimat.map((o) => o.teks_minang).join(" "));
      const kosa = (out.kosakata_kunci || []).slice(0, 5);
      out.kosakata_kunci = (kosa.length >= 3 ? kosa : fromText.map((k) => ({ kata: k.kata, arti: k.arti, catatan: k.catatan }))).slice(0, 5);
      const rule = KATO_NAN_AMPEK.find((k) => k.name === out.target_kato) || KATO_NAN_AMPEK[0];
      out.do_dont = {
        lakukan: (out.do_dont?.lakukan?.length ? out.do_dont.lakukan : rule.contoh.slice(0, 2)).slice(0, 2),
        hindari: (out.do_dont?.hindari?.length ? out.do_dont.hindari : rule.hindari.slice(0, 3)).slice(0, 3)
      };
      out.rujukan = SUMBER_RUJUKAN;
      out.sumber = "Gemini Flash + Mini-RAG (kurasi Kamus Balai Bahasa/LKAAM)";
      return NextResponse.json(out);
    }

    return NextResponse.json(fallback(body));
  } catch {
    return NextResponse.json({ error: "Gagal membuat saran" }, { status: 500 });
  }
}

