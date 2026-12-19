import { NextRequest, NextResponse } from "next/server";
import { callGeminiJSON, guessKato, pickPetatah, RAG_CONTEXT, validPetatah, KATO_NAN_AMPEK, normalize, normalizeKatoName, findKosakata, SUMBER_RUJUKAN } from "@/lib/rag";

export const runtime = "nodejs";

type Req = { situasi: string; lawanBicara: string; saluran: string };

type TanyoOut = {
  target_kato: string;
  alasan_kato: string;
  opsi_kalimat: { tipe: string; teks_minang: string; arti_indonesia: string }[];
  kosakata_kunci: { kata: string; arti: string; catatan: string }[];
  petatah_petitih: { teks: string; makna: string };
  rujukan?: string[];
  sumber?: string;
};

function fallback(body: Req): TanyoOut {
  const target = guessKato(body.lawanBicara);
  const rule = KATO_NAN_AMPEK.find((k) => k.name === target) || KATO_NAN_AMPEK[0];
  const p = pickPetatah(`${body.situasi} ${body.lawanBicara}`);
  const s = normalize(body.situasi);

  let ringkas = `Ampun ${body.lawanBicara || "Mak"}, ambo nio manyampaikan maksud ambo jo elok.`;
  let halus = `Ampun ${body.lawanBicara || "Mak"}, sabalun jo sasudahnyo ambo mintak maaf. Baa kok ambo manyampaikan maksud ambo ko jo elok?`;
  let artiRingkas = `Mohon ${body.lawanBicara || "Mak"}, saya ingin menyampaikan maksud saya dengan baik.`;
  let artiHalus = `Mohon ${body.lawanBicara || "Mak"}, sebelum dan sesudahnya saya minta maaf. Bagaimana kalau saya menyampaikan maksud saya ini dengan baik?`;

  if (s.includes("terima kasih") || s.includes("tarimo kasih")) {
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
  } else if (s.includes("pendapat") || s.includes("usul") || s.includes("acara")) {
    ringkas = "Mohon Mak, manuruik ambo eloknyo kito bicarokan dulu basamo.";
    halus = "Ampun Mak, rancak bana usua tu. Wak ambo badao saketek, eloknyo kito rundingan dulu basamo supayo pas untuak sadonyo.";
    artiRingkas = "Mohon Mak, menurut saya sebaiknya kita bicarakan dulu bersama.";
    artiHalus = "Mohon maaf Mak, usul itu sangat baik. Saya hanya menyampaikan sedikit, sebaiknya kita rundingkan dulu bersama supaya pas untuk semuanya.";
  }

  const kosa = findKosakata(`${ringkas} ${halus}`);
  const kosakata_kunci = (kosa.length ? kosa : [
    { kata: "ambo", arti: "saya (halus/merendah)", catatan: "Dipakai saat mandaki/malereang, bukan 'awak/den'." },
    { kata: "buliah", arti: "boleh/minta izin", catatan: "Penanda sopan saat meminta atau menyampaikan." },
    { kata: "mohon/ampun", arti: "permisi/maaf hormat", catatan: "Pembuka tutur hormat ke yang dituakan." }
  ]).slice(0, 5).map((k) => ({ kata: k.kata, arti: k.arti, catatan: k.catatan }));

  return {
    target_kato: target,
    alasan_kato: `Lawan bicara "${body.lawanBicara}" menuntut ${target}: ${rule.ciri}`,
    opsi_kalimat: [
      { tipe: "Ringkas (Chat WA)", teks_minang: ringkas, arti_indonesia: artiRingkas },
      { tipe: "Halus (Lisan)", teks_minang: halus, arti_indonesia: artiHalus }
    ],
    kosakata_kunci,
    petatah_petitih: { teks: p.teks, makna: p.makna },
    rujukan: SUMBER_RUJUKAN,
    sumber: "Aturan kurasi lokal + Mini-RAG (Kamus/ABS-SBK)"
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Req;
    if (!body.situasi?.trim()) return NextResponse.json({ error: "Situasi kosong" }, { status: 400 });

    const system = `Kamu adalah "KatoKito", asisten etika tutur Minangkabau (Mamak Digital).
Tugas: hasilkan kalimat Minang yang sopan sesuai Kato Nan Ampek untuk situasi nyata pengguna.

ATURAN WAJIB:
1. Gunakan HANYA pengetahuan dari KONTEKS KURASI (disusun dari rujukan Kamus Minangkabau-Indonesia Balai Bahasa Sumbar, KBBI, dan Kato Nan Ampek/petatah-petitih LKAAM-BAM). DILARANG mengarang petatah-petitih baru.
2. Bahasa Minang harus natural (bukan terjemahan kaku). Pakai partikel wajar: yo, lah, kok, se, ndak/indak, alah, ka, di, untuak.
3. Pilih target_kato sesuai lawan bicara: orang tua/mamak/tetua/guru -> Kato Mandaki; adik/anak -> Kato Manurun; kawan sebaya -> Kato Mandata; mertua/besan/sumando/penghulu -> Kato Malereang.
4. Beri 2 opsi: "Ringkas (Chat WA)" (singkat, tetap sopan) dan "Halus (Lisan)" (lebih lengkap, sangat hormat).
5. kosakata_kunci 3-5 item: kata Minang penting dari kalimatmu, dengan arti dan catatan etika pakainya (makna harus sesuai kamus/konteks kurasi).
6. petatah_petitih.teks HARUS persis salah satu dari daftar kurasi.
7. Keluarkan HANYA JSON valid.

KONTEKS KURASI:
${RAG_CONTEXT}

FORMAT JSON:
{
  "target_kato": "Kato Mandaki|Kato Manurun|Kato Mandata|Kato Malereang",
  "alasan_kato": "alasan singkat kenapa kato ini dipakai",
  "opsi_kalimat": [
    {"tipe":"Ringkas (Chat WA)","teks_minang":"...","arti_indonesia":"..."},
    {"tipe":"Halus (Lisan)","teks_minang":"...","arti_indonesia":"..."}
  ],
  "kosakata_kunci": [{"kata":"...","arti":"...","catatan":"..."}],
  "petatah_petitih": {"teks":"(persis dari kurasi)","makna":"..."}
}`;

    const prompt = `Situasi: ${body.situasi}\nLawan bicara: ${body.lawanBicara}\nSaluran: ${body.saluran}\n\nBuat respons JSON.`;
    const out = (await callGeminiJSON(system, prompt)) as TanyoOut | null;

    if (out && Array.isArray(out.opsi_kalimat) && out.opsi_kalimat.length >= 2) {
      out.target_kato = normalizeKatoName(out.target_kato || guessKato(body.lawanBicara));
      out.petatah_petitih = {
        teks: validPetatah(out.petatah_petitih?.teks || "", `${body.situasi} ${body.lawanBicara} ${out.target_kato}`),
        makna: out.petatah_petitih?.makna || pickPetatah(body.situasi).makna
      };
      const fromText = findKosakata(out.opsi_kalimat.map((o) => o.teks_minang).join(" "));
      const kosa = (out.kosakata_kunci || []).slice(0, 5);
      out.kosakata_kunci = (kosa.length >= 3 ? kosa : fromText.map((k) => ({ kata: k.kata, arti: k.arti, catatan: k.catatan }))).slice(0, 5);
      out.rujukan = SUMBER_RUJUKAN;
      out.sumber = "Gemini Flash + Mini-RAG (kurasi Kamus Balai Bahasa/LKAAM)";
      return NextResponse.json(out);
    }

    return NextResponse.json(fallback(body));
  } catch {
    return NextResponse.json({ error: "Gagal membuat saran" }, { status: 500 });
  }
}
