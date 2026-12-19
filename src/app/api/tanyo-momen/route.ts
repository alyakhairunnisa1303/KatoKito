import { NextRequest, NextResponse } from "next/server";
import { callGeminiJSON, guessKato, pickPetatah, RAG_CONTEXT, validPetatah, KATO_NAN_AMPEK, PETATAH_PETITIH, normalize, normalizeKatoName, findKosakata, findOpenLexicon, SUMBER_LOGAT, getMamakTemplate, isMamakLawan, getPetatahById } from "@/lib/rag";
import type { MamakTemplate } from "@/lib/rag";
import type { KatoType } from "@/data/knowledge";
import { deescalationReply, detectAbusiveLanguage, SUMBER_BAHASA_KASAR } from "@/lib/speech-safety";
import { SOURCE_KATO_NAN_AMPEK, SOURCE_KAMUS_MINANG } from "@/data/dialects";

export const runtime = "nodejs";

type Req = { situasi: string; lawanBicara: string; saluran: string; level?: "pemula" | "fasih"; konteksTambahan?: string };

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

function sukuKata(kata: string) {
  const m = kata.match(/^([\p{L}]+)([^\p{L}]*)$/u);
  if (!m) return kata;
  const inti = m[1] ?? kata;
  const tanda = m[2] ?? "";
  const units = inti.match(/ny|ng|[aeiou]|[^aeiou]/giu) ?? [];
  const suku: string[] = [];
  const isVowel = (u?: string) => !!u && /^[aeiou]$/iu.test(u);
  let i = 0;

  while (i < units.length) {
    const first = units[i];
    if (!first) break;
    let current = "";
    if (!isVowel(first)) {
      current += first;
      i++;
    }
    while (i < units.length) {
      const v = units[i];
      if (!isVowel(v)) break;
      current += v;
      i++;
    }
    const next = units[i];
    const after = units[i + 1];
    if (next && !isVowel(next) && (!after || !isVowel(after))) {
      current += next;
      i++;
    }
    if (current) suku.push(current);
  }

  return (suku.join("-") || inti) + tanda;
}

function fonetikSimple(teks: string) {
  return (teks || "").trim().split(/\s+/).filter(Boolean).map(sukuKata).join(" ");
}

function inginBeliDariNenek(body: Req) {
  const s = normalize(`${body.situasi} ${body.lawanBicara}`);
  return /nenek/.test(s) && /(beli|membeli|mambali|belikan|membelikan)/.test(s) && !/(untuak|untuk|bagi)/.test(s);
}

function beliDariNenekHasil(body: Req): TanyoOut {
  const rule = KATO_NAN_AMPEK[0];
  const p = getPetatahById("p1");
  const ringkas = "Nenek, ambo nio mambali baju nan dijua Nenek tu. Baa hargonyo?";
  const halus = "Ampun Nenek, ambo nio mambali baju nan dijua Nenek tu. Buliah ambo batanyo hargonyo? Tarimo kasih sabalunnyo.";
  return {
    target_kato: "Kato Mandaki",
    alasan_kato: `Lawan bicara "${body.lawanBicara || "Nenek"}" termasuk yang dituakan, jadi pakai Kato Mandaki: ${rule.ciri}`,
    opsi_kalimat: [
      { tipe: "Ringkas (Chat WA)", teks_minang: ringkas, fonetik_baca: fonetikSimple(ringkas), arti_indonesia: "Nenek, saya ingin membeli baju yang Nenek jual itu. Berapa harganya?" },
      { tipe: "Halus (Lisan)", teks_minang: halus, fonetik_baca: fonetikSimple(halus), arti_indonesia: "Mohon Nenek, saya ingin membeli baju yang Nenek jual itu. Boleh saya tanya harganya? Terima kasih sebelumnya." }
    ],
    kosakata_kunci: [
      { kata: "Nenek", arti: "nenek; sapaan hormat untuk orang tua dalam keluarga", catatan: "Sapaan hormat; pakai Kato Mandaki." },
      { kata: "ambo", arti: "saya (merendah diri)", catatan: "Bentuk diri yang sopan saat berbicara dengan Nenek." },
      { kata: "mambali", arti: "membeli", catatan: "Kata kerja Minang untuk 'membeli'." },
      { kata: "dijua", arti: "dijual", catatan: "Menunjukkan barang yang dijual Nenek." },
      { kata: "buliah", arti: "boleh (minta izin)", catatan: "Membuat pertanyaan harga terasa sopan." }
    ],
    do_dont: {
      lakukan: ["Awali dengan 'Nenek' atau 'Ampun Nenek'.", "Tanyakan harga dengan 'Baa hargonyo?' setelah menyebut maksud."],
      hindari: ["'den/awak' untuk diri sendiri", "'oi/woi' atau nada menawar kasar", "langsung menyebut harga tanpa sapaan"]
    },
    petatah_petitih: { teks: p.teks, makna: p.makna },
    rujukan: [`${SOURCE_KATO_NAN_AMPEK.label} | ${SOURCE_KATO_NAN_AMPEK.url}`, `${SOURCE_KAMUS_MINANG.label} | ${SOURCE_KAMUS_MINANG.url}`],
    sumber: "Kurasi lokal: contoh beli dari Nenek (Kato Mandaki)"
  };
}

function mamakHasil(body: Req, t: MamakTemplate): TanyoOut {
  const rule = KATO_NAN_AMPEK[0];
  const p = getPetatahById(t.petatahId);
  const result: TanyoOut = {
    target_kato: "Kato Mandaki",
    alasan_kato: `Lawan bicara "${body.lawanBicara}" menuntut Kato Mandaki: ${rule.ciri}`,
    opsi_kalimat: [
      { tipe: "Ringkas (Chat WA)", teks_minang: t.ringkas, fonetik_baca: t.fonetikRingkas, arti_indonesia: t.artiRingkas },
      { tipe: "Halus (Lisan)", teks_minang: t.halus, fonetik_baca: t.fonetikHalus, arti_indonesia: t.artiHalus }
    ],
    kosakata_kunci: t.kosakata.map((k) => ({ kata: k.kata, arti: k.arti, catatan: k.catatan })),
    do_dont: { lakukan: t.lakukan, hindari: t.hindari },
    petatah_petitih: { teks: p.teks, makna: p.makna },
    rujukan: [`${SOURCE_KATO_NAN_AMPEK.label} | ${SOURCE_KATO_NAN_AMPEK.url}`],
    sumber: "Kurasi lokal: templat Mamak + kerangka Kato Nan Ampek"
  };
  if (/(dana|biaya|anggaran|keuangan|terbatas|kamampuan)/.test(normalize(body.situasi))) {
    result.opsi_kalimat = [
      {
        tipe: "Ringkas (Chat WA)",
        teks_minang: "Ampun Mamak, dana keluarga alun cukuik untuak acara gadang. Buliah kito rundiang baliak supayo sasuai jo kamampuan kito?",
        fonetik_baca: "Am-pun Ma-mak, da-na ke-lu-ar-ga a-lun cu-kuik un-tuak a-ca-ra ga-dang. Bu-liah ki-to run-di-ang ba-liak su-pa-yo sa-su-ai jo ka-mam-pu-an ki-to?",
        arti_indonesia: "Mohon Mamak, dana keluarga belum cukup untuk acara besar. Bolehkah kita membicarakannya lagi agar sesuai kemampuan kita?"
      },
      {
        tipe: "Halus (Lisan)",
        teks_minang: "Ampun Mamak, ambo hargoi bana niaik Mamak. Cuma ambo raso dana keluarga alun cukuik untuak acara gadang. Eloknyo kito rundiang baliak, supayo acara ko tetap rancak jo sasuai kamampuan keluarga.",
        fonetik_baca: "Am-pun Ma-mak, am-bo har-goi ba-na ni-aik Ma-mak. Cu-ma am-bo ra-so da-na ke-lu-ar-ga a-lun cu-kuik un-tuak a-ca-ra ga-dang. E-lok-nyo ki-to run-di-ang ba-liak, su-pa-yo a-ca-ra ko te-tap ran-cak jo sa-su-ai ka-mam-pu-an ke-lu-ar-ga.",
        arti_indonesia: "Mohon Mamak, saya sangat menghargai niat Mamak. Namun, menurut saya dana keluarga belum cukup untuk acara besar. Sebaiknya kita membicarakannya lagi agar acaranya tetap baik dan sesuai kemampuan keluarga."
      }
    ];
    result.kosakata_kunci = [
      { kata: "ambo", arti: "saya", catatan: "Kata ganti yang santun kepada Mamak." },
      { kata: "alun cukuik", arti: "belum cukup", catatan: "Menyampaikan keterbatasan tanpa menyalahkan." },
      { kata: "buliah kito rundiang", arti: "bolehkah kita berunding", catatan: "Mengajak mencari keputusan bersama." },
      { kata: "kamampuan", arti: "kemampuan", catatan: "Menjelaskan batas dana keluarga dengan halus." }
    ];
    result.do_dont = {
      lakukan: ["Hargai niat Mamak sebelum menyampaikan batas dana.", "Ajak berunding dan usulkan acara sesuai kemampuan."],
      hindari: ["Langsung menolak atau menyalahkan Mamak.", "Menjanjikan biaya yang belum tersedia."]
    };
  }
  return result;
}

function tanggapiKataKasar(body: Req): TanyoOut {
  const target = normalizeKatoName(guessKato(body.lawanBicara));
  const reply = deescalationReply(target, body.lawanBicara);
  const petatah = getPetatahById("p1");
  return {
    target_kato: target,
    alasan_kato: "Situasi memuat kata yang berpotensi menghina. Saran ini menetapkan batas dengan tenang dan tidak membalas makian.",
    opsi_kalimat: [
      { tipe: "Ringkas (Chat WA)", teks_minang: reply.ringkas, arti_indonesia: reply.artiRingkas },
      { tipe: "Halus (Lisan)", teks_minang: reply.halus, arti_indonesia: reply.artiHalus }
    ],
    kosakata_kunci: [
      { kata: "indak sanang", arti: "tidak senang", catatan: "Menyampaikan batas tanpa menyerang balik." },
      { kata: "elok-elok", arti: "dengan baik-baik", catatan: "Mengajak menurunkan ketegangan." },
      { kata: "rundiang", arti: "membicarakan", catatan: "Mengajak mencari jalan keluar bersama." }
    ],
    do_dont: {
      lakukan: ["Sebutkan bahwa kata-kata itu membuat tidak nyaman.", "Ajak bicara lagi saat suasana lebih tenang."],
      hindari: ["Membalas dengan makian.", "Meneruskan percakapan bila terasa tidak aman."]
    },
    petatah_petitih: { teks: petatah.teks, makna: petatah.makna },
    rujukan: SUMBER_BAHASA_KASAR,
    sumber: "Saran de-eskalasi + kurasi tutur lokal"
  };
}

type KurasiTeks = {
  ringkas: string;
  halus: string;
  artiRingkas: string;
  artiHalus: string;
  lakukan: string[];
  hindari: string[];
};

type Konteks = { target: KatoType; sapaan: string; diri: string; detail: string; topikOrang: string; s: string };

const TERJEMAHAN_DETAIL: Record<string, string> = {
  pulang: "pulang", keluar: "kalua", pergi: "pergi", rumah: "rumah",
  kuliah: "manuntuik ilimu", merantau: "marantau", kabar: "kabar",
  sehat: "sehat", kopi: "kopi", nasi: "nasi", baju: "baju",
  air: "aia", uang: "pitih", buku: "buku", tugas: "tugas",
  sekolah: "sakolah", lagi: "lai"
};

function sapaanDari(target: KatoType, lawan: string) {
  const l = normalize(lawan).replace(/\([^)]*\)/g, "").trim();
  if (target === "Kato Manurun") return "Nak";
  if (target === "Kato Mandata") return "Sanak";
  if (target === "Kato Malereng") return "Amak";
  if (/kakek|datuk/.test(l)) return "Kakek";
  if (/nenek/.test(l)) return "Nenek";
  if (/mamak/.test(l)) return "Mamak";
  if (/ibu|emak|amak/.test(l)) return "Ibu";
  if (/bapak|apak|ayah/.test(l)) return "Bapak";
  if (/guru/.test(l)) return "Pak Guru";
  if (/uni|kak/.test(l)) return "Uni";
  if (/uda|abang/.test(l)) return "Uda";
  if (/penjual|lapau|warung|kios/.test(l)) return "Buk";
  return l.split(" ")[0] || "Mak";
}

function diriDari(target: KatoType) {
  if (target === "Kato Mandata") return "awak";
  if (target === "Kato Malereng") return "ambo";
  return "ambo";
}

const AKHIR_DETAIL = new Set(["ke", "ka", "di", "kepada", "untuk", "untuak", "dari", "pada", "dan", "dengan", "doh", "yo"]);

function ambilDetail(s: string) {
  const tujuan = s.match(/(pulang|keluar|pergi|marantau|kuliah|belajar|masuk|main)\b/);
  if (/(izin|permisi)/.test(s) && tujuan && tujuan[1]) return tujuan[1];
  for (const v of ["izin", "pesan", "memesan", "beli", "membeli", "mambali", "mau", "ingin", "nio"]) {
    const m = s.match(new RegExp(`${v}\\s+([a-z]+(?:\\s+[a-z]+)?)`));
    if (m && m[1]) {
      return m[1].trim().split(" ").filter((w) => !AKHIR_DETAIL.has(w)).join(" ").trim();
    }
  }
  return "";
}

function detailMinang(detail: string) {
  return detail.split(" ").map((w) => TERJEMAHAN_DETAIL[w] || w).join(" ");
}

const GAYA_BAKU: Record<string, string> = { aden: "ambo", indk: "indak", ndak: "indak", nggak: "indak", doh: "yo", lagi: "lai", sekolah: "sakolah" };

function bakuDetail(detail: string) {
  return detail.split(" ").map((w) => GAYA_BAKU[w] || w).join(" ");
}

function pilihTeks(k: Konteks, teks: Record<KatoType, KurasiTeks>) {
  return teks[k.target];
}

const INTEN_KURASI: { id: string; cocok: (s: string) => boolean; bentuk: (k: Konteks) => KurasiTeks }[] = [
  {
    id: "beli",
    cocok: (s) => /(beli|membeli|mambali|pesan|memesan|lapau|warung)/.test(s),
    bentuk: (k) => {
      const d = detailMinang(k.detail) || "barang";
      return pilihTeks(k, {
        "Kato Mandaki": {
          ringkas: `${k.sapaan}, buliah ambo mambali ${d} tu? Baa hargonyo?`,
          halus: `Ampun ${k.sapaan}, ambo nio mambali ${d} nan dijuo. Buliah ambo batanyo hargonyo? Tarimo kasih sabalunnyo.`,
          artiRingkas: `${k.sapaan}, boleh saya membeli ${d} itu? Berapa harganya?`,
          artiHalus: `Mohon ${k.sapaan}, saya ingin membeli ${d} yang dijual. Boleh saya menanyakan harganya? Terima kasih sebelumnya.`,
          lakukan: [`Sebut barang: '${d}'.`, "Tanyakan harga dengan 'baa hargonyo'."],
          hindari: ["langsung menawar kasar", "'oi/woi'", "tanpa sapaan hormat"]
        },
        "Kato Manurun": {
          ringkas: `Nak, ambo nio mambali ${d} tu. Baa hargonyo?`,
          halus: `Nak, ambo nio mambali ${d} tu untuak sanak. Cubo tanyo hargonyo elok-elok yo.`,
          artiRingkas: `Nak, saya ingin membeli ${d} itu. Berapa harganya?`,
          artiHalus: `Nak, saya ingin membeli ${d} itu untuk kamu. Tanyalah harganya dengan baik ya.`,
          lakukan: ["Gunakan 'Nak' atau 'Dik'.", "Ajarkan bertanya harga dengan sopan."],
          hindari: ["membentak", "kata kotor", "meremehkan"]
        },
        "Kato Mandata": {
          ringkas: `${k.sapaan}, awak nio beli ${d} tu. Baa hargonyo?`,
          halus: `${k.sapaan}, awak nio mambali ${d} tu. Yoklah tanyo hargonyo dulu, sanak.`,
          artiRingkas: `${k.sapaan}, saya mau membeli ${d} itu. Berapa harganya?`,
          artiHalus: `${k.sapaan}, saya mau membeli ${d} itu. Yuk tanya harganya dulu, teman.`,
          lakukan: ["Pakai 'awak' dan 'yoklah'.", "Tetap saling menghargai."],
          hindari: ["memaksa", "menghina", "oi/woi berlebihan"]
        },
        "Kato Malereng": {
          ringkas: `Amak, buliah ambo mambali ${d} tu? Baa hargonyo?`,
          halus: `Amak, ambo nio mambali ${d} tu. Buliah kito rundiang dulu tantang hargonyo?`,
          artiRingkas: `Pak, boleh saya membeli ${d} itu? Berapa harganya?`,
          artiHalus: `Pak, saya ingin membeli ${d} itu. Boleh kita bicarakan dulu harganya?`,
          lakukan: ["Pakai 'ambo' dan 'buliah kito'.", "Jangan langsung menawar keras."],
          hindari: ["menolak terang-terangan", "blak-blakan", "bahasa kasar"]
        }
      });
    }
  },
  {
    id: "izin",
    cocok: (s) => /(izin|permisi|boleh|buliah)/.test(s),
    bentuk: (k) => {
      const d = detailMinang(k.detail) || "pulang";
      return pilihTeks(k, {
        "Kato Mandaki": {
          ringkas: `${k.sapaan}, buliah ambo ${d}?`,
          halus: `Ampun ${k.sapaan}, ambo nio ${d}. Buliah ambo minta izin? Tarimo kasih sabalunnyo.`,
          artiRingkas: `${k.sapaan}, boleh saya ${d}?`,
          artiHalus: `Mohon ${k.sapaan}, saya ingin ${d}. Boleh saya minta izin? Terima kasih sebelumnya.`,
          lakukan: [`Sebut maksud: '${d}'.`, "Pakai 'buliah' saat meminta izin."],
          hindari: ["menyuruh tanpa permisi", "'den/awak'", "nada menuntut"]
        },
        "Kato Manurun": {
          ringkas: `Nak, ambo ka ${d} dulu, kabari ambo yo.`,
          halus: `Nak, ambo ka ${d} saketek. Cubo tunggu di rumah, ambo baliak lagi yo.`,
          artiRingkas: `Nak, saya akan ${d} dulu, kabari saya ya.`,
          artiHalus: `Nak, saya akan ${d} sebentar. Tunggulah di rumah, saya kembali lagi ya.`,
          lakukan: ["Berikan kabar dengan kalimat pendek.", "Gunakan 'cubo' dan 'yo'."],
          hindari: ["membentak", "meninggalkan tanpa kabar", "kata kotor"]
        },
        "Kato Mandata": {
          ringkas: `${k.sapaan}, awak ka ${d} dulu yo. Dulu kita jumpa lagi.`,
          halus: `${k.sapaan}, awak nio ${d} dulu. Yoklah kabari awak kalau kau butuh tolong.`,
          artiRingkas: `${k.sapaan}, saya akan ${d} dulu ya. Sampai jumpa lagi.`,
          artiHalus: `${k.sapaan}, saya mau ${d} dulu. Kabari saya kalau kamu butuh bantuan, ya.`,
          lakukan: ["Pakai 'awak' dan 'yoklah'.", "Sampaikan kabar pulang/pergimu."],
          hindari: ["memaksa", "menghina", "terlalu kasar"]
        },
        "Kato Malereng": {
          ringkas: `Amak, buliah ambo ${d}?`,
          halus: `Amak, ambo nio ${d}. Buliah ambo maharok restu Amak?`,
          artiRingkas: `Pak, boleh saya ${d}?`,
          artiHalus: `Pak, saya ingin ${d}. Boleh saya memohon restu Bapak?`,
          lakukan: ["Pakai 'buliah' dan 'maharok restu'.", "Jaga perasaan lawan bicara."],
          hindari: ["menuntut izin", "terlalu blak-blakan", "menegur di depan umum"]
        }
      });
    }
  },
  {
    id: "kabar",
    cocok: (s) => /(kabar|sehat|apa kabar|ba.a kaba)/.test(s),
    bentuk: (k) => {
      const y = k.topikOrang || k.sapaan;
      return pilihTeks(k, {
        "Kato Mandaki": {
          ringkas: `${k.sapaan}, baa kabar ${y}? Ambo harok ${y} sehat.`,
          halus: `Ampun ${k.sapaan}, ambo nio batanyo kabar ${y}. Mudah-mudahan ${y} sehat jo sanang hati.`,
          artiRingkas: `${k.sapaan}, bagaimana kabar ${y}? Saya harap ${y} sehat.`,
          artiHalus: `Mohon ${k.sapaan}, saya ingin menanyakan kabar ${y}. Semoga ${y} sehat dan senang hatinya.`,
          lakukan: ["Awali dengan sapaan hormat.", "Tanyakan kabar dengan 'baa kabar'."],
          hindari: ["'oi/woi'", "tanpa sapaan", "nada terburu-buru"]
        },
        "Kato Manurun": {
          ringkas: `Nak, baa kabar sanak? Ambo harok sanak sehat.`,
          halus: `Nak, ambo nio batanyo kabar sanak. Cubo kabari ambo kalau sanak butuh apa-apa yo.`,
          artiRingkas: `Nak, bagaimana kabarmu? Saya harap kamu sehat.`,
          artiHalus: `Nak, saya ingin menanyakan kabar kamu. Kabari saya kalau kamu butuh apa-apa, ya.`,
          lakukan: ["Pakai 'Nak/Dik' dan 'sanak'.", "Nada menyayangi."],
          hindari: ["membentak", "menghina", "meremehkan"]
        },
        "Kato Mandata": {
          ringkas: `${k.sapaan}, ba'a kaba? Lamo ndak basuo yo.`,
          halus: `${k.sapaan}, ambo nio batanyo kabar kau. Baa kabanyo? Sehat-sehat se yo.`,
          artiRingkas: `${k.sapaan}, apa kabar? Sudah lama tidak bertemu ya.`,
          artiHalus: `${k.sapaan}, saya mau menanyakan kabar kamu. Bagaimana kabarnya? Sehat-sehat ya.`,
          lakukan: ["Pakai 'ba'a kaba' dan 'yo'.", "Tetap akrab tapi saling menghargai."],
          hindari: ["menghina", "memaksa", "oi/woi berlebihan"]
        },
        "Kato Malereng": {
          ringkas: `Amak, buliah ambo batanyo kabar ${y}?`,
          halus: `Amak, ambo nio batanyo kabar ${y}. Mudah-mudahan ${y} sehat jo sanang hati.`,
          artiRingkas: `Pak, boleh saya menanyakan kabar ${y}?`,
          artiHalus: `Pak, saya ingin menanyakan kabar ${y}. Semoga ${y} sehat dan senang hatinya.`,
          lakukan: ["Pakai 'ambo' dan 'buliah'.", "Jaga kesan hormat."],
          hindari: ["terlalu akrab", "blak-blakan", "menegur di depan umum"]
        }
      });
    }
  },
  {
    id: "tolong",
    cocok: (s) => /(minta tolong|tolong|bantu|patolong)/.test(s),
    bentuk: (k) => pilihTeks(k, {
      "Kato Mandaki": {
        ringkas: `${k.sapaan}, buliah ambo minta tolong saketek?`,
        halus: `Ampun ${k.sapaan}, ambo nio minta patolong saketek. Buliah ${k.sapaan} bantu ambo? Tarimo kasih sabalunnyo.`,
        artiRingkas: `${k.sapaan}, boleh saya minta tolong sedikit?`,
        artiHalus: `Mohon ${k.sapaan}, saya ingin minta bantuan sedikit. Boleh ${k.sapaan} membantu saya? Terima kasih sebelumnya.`,
        lakukan: ["Pakai 'buliah' dan 'saketek'.", "Ucapkan 'tarimo kasih sabalunnyo'."],
        hindari: ["menyuruh tanpa permisi", "'den/awak'", "nada menuntut"]
      },
      "Kato Manurun": {
        ringkas: `Nak, cubo bantu ambo saketek yo.`,
        halus: `Nak, ambo nio minta tolong saketek. Cubo bantu ambo elok-elok yo.`,
        artiRingkas: `Nak, tolong bantu saya sedikit ya.`,
        artiHalus: `Nak, saya ingin minta bantuan sedikit. Tolong bantu dengan baik ya.`,
        lakukan: ["Gunakan 'cubo' dan 'yo'.", "Berikan arahan yang lembut."],
        hindari: ["membentak", "meremehkan", "kata kotor"]
      },
      "Kato Mandata": {
        ringkas: `${k.sapaan}, buliah awak minta tolong? Yoklah bantu awak saketek.`,
        halus: `${k.sapaan}, awak nio minta tolong saketek. Kalau kau sempat, yoklah kito bantu-bantu.`,
        artiRingkas: `${k.sapaan}, boleh saya minta tolong? Yuk bantu saya sedikit.`,
        artiHalus: `${k.sapaan}, saya mau minta tolong sedikit. Kalau kamu sempat, yuk kita bantu-bantu.`,
        lakukan: ["Pakai 'awak' dan 'yoklah'.", "Tawarkan kerja sama, bukan perintah."],
        hindari: ["memaksa", "menghina", "terlalu kasar"]
      },
      "Kato Malereng": {
        ringkas: `Amak, buliah ambo minta patolong?`,
        halus: `Amak, ambo nio minta patolong saketek. Buliah kito rundiang dulu caronyo?`,
        artiRingkas: `Pak, boleh saya minta bantuan?`,
        artiHalus: `Pak, saya ingin minta bantuan sedikit. Boleh kita bicarakan dulu caranya?`,
        lakukan: ["Pakai 'patolong' dan 'rundiang'.", "Hindari memerintah langsung."],
        hindari: ["terlalu blak-blakan", "menyudutkan", "menegur di depan umum"]
      }
    })
  },
  {
    id: "terima-kasih",
    cocok: (s) => /(terima kasih|tarimo kasih|makasi|berterima kasih)/.test(s),
    bentuk: (k) => pilihTeks(k, {
      "Kato Mandaki": {
        ringkas: `${k.sapaan}, tarimo kasih banyak ateh patolongannyo. Ambo sanang bana.`,
        halus: `Ampun ${k.sapaan}, tarimo kasih banyak ateh patolongannyo. Ambo tarimo budi ${k.sapaan} jo sanang hati.`,
        artiRingkas: `${k.sapaan}, terima kasih banyak atas pertolongannya. Saya sangat senang.`,
        artiHalus: `Mohon ${k.sapaan}, terima kasih banyak atas pertolongannya. Saya menerima kebaikan ${k.sapaan} dengan senang hati.`,
        lakukan: ["Pakai 'tarimo kasih', bukan 'makasi'.", "Sertakan 'tarimo budi'."],
        hindari: ["'makasi/thanks'", "'den/awak'", "tanpa sapaan"]
      },
      "Kato Manurun": {
        ringkas: `Nak, tarimo kasih yo ateh bantuan sanak.`,
        halus: `Nak, ambo tarimo kasih ateh patolong sanak. Sanak elok bana yo.`,
        artiRingkas: `Nak, terima kasih ya atas bantuanmu.`,
        artiHalus: `Nak, saya terima kasih atas bantuanmu. Kamu sangat baik ya.`,
        lakukan: ["Gunakan 'Nak' dan 'yo'.", "Berikan apresiasi hangat."],
        hindari: ["membentak", "meremehkan", "kata kotor"]
      },
      "Kato Mandata": {
        ringkas: `${k.sapaan}, makasih ya! Awak sanang bana dibantu.`,
        halus: `${k.sapaan}, tarimo kasih banyak ateh bantuan kau. Awak hargoi bana yo.`,
        artiRingkas: `${k.sapaan}, makasih ya! Saya senang sekali dibantu.`,
        artiHalus: `${k.sapaan}, terima kasih banyak atas bantuanmu. Saya sangat menghargainya, ya.`,
        lakukan: ["Pakai 'awak' dan 'yo'.", "Boleh akrab tapi tetap menghargai."],
        hindari: ["menghina", "memaksa", "terlalu kasar"]
      },
      "Kato Malereng": {
        ringkas: `Amak, tarimo kasih banyak ateh perhatian Amak.`,
        halus: `Amak, ambo tarimo kasih ateh patolong Amak. Ambo hargoi bana.`,
        artiRingkas: `Pak, terima kasih banyak atas perhatian Bapak.`,
        artiHalus: `Pak, saya terima kasih atas bantuan Bapak. Saya sangat menghargainya.`,
        lakukan: ["Pakai 'ambo' dan tarimo kasih.", "Jaga kesan hormat."],
        hindari: ["terlalu akrab", "blak-blakan", "menyudutkan"]
      }
    })
  },
  {
    id: "maaf",
    cocok: (s) => /(maaf|minta maaf|kalaluan|salah (saya|aku|ambo))/.test(s),
    bentuk: (k) => pilihTeks(k, {
      "Kato Mandaki": {
        ringkas: `${k.sapaan}, ambo mintak maaf ateh kalaluan ambo.`,
        halus: `Ampun ${k.sapaan}, barek hati ambo manyampaikan ko. Ambo mintak maaf nan sabana-bana ateh kalaluan ambo.`,
        artiRingkas: `${k.sapaan}, saya minta maaf atas kesalahan saya.`,
        artiHalus: `Mohon ${k.sapaan}, dengan berat hati saya menyampaikan ini. Saya minta maaf sungguh-sungguh atas kesalahan saya.`,
        lakukan: ["Akui kesalahan dengan 'kalaluan ambo'.", "Awali dengan 'Ampun'."],
        hindari: ["alasan membela diri", "'den/awak'", "nada menantang"]
      },
      "Kato Manurun": {
        ringkas: `Nak, ambo mintak maaf ateh tadi. Jan marah yo.`,
        halus: `Nak, ambo mintak maaf nan sabana-bana ateh tadi. Cubo danga panjalehan ambo elok-elok yo.`,
        artiRingkas: `Nak, saya minta maaf atas tadi. Jangan marah ya.`,
        artiHalus: `Nak, saya minta maaf sungguh-sungguh atas tadi. Dengarkan penjelasan saya dengan baik, ya.`,
        lakukan: ["Minta maaf dengan lembut.", "Gunakan 'cubo' dan 'yo'."],
        hindari: ["membentak", "meremehkan", "kata kotor"]
      },
      "Kato Mandata": {
        ringkas: `${k.sapaan}, maaf ya, awak agak kasar tadi.`,
        halus: `${k.sapaan}, awak mintak maaf ateh kato awak tadi. Awak hargoi bana sanak, yo.`,
        artiRingkas: `${k.sapaan}, maaf ya, saya agak kasar tadi.`,
        artiHalus: `${k.sapaan}, saya minta maaf atas kata-kata saya tadi. Saya sangat menghargai kamu, ya.`,
        lakukan: ["Akuinya tanpa merendahkan.", "Pakai 'awak' dan 'yo'."],
        hindari: ["menghina", "memaksa", "sombong"]
      },
      "Kato Malereng": {
        ringkas: `Amak, ambo mintak maaf ateh tadi.`,
        halus: `Amak, ambo mintak maaf nan sabana-bana. Cuma ambo indak nio manyangko, eloknyo kito rundiang dulu.`,
        artiRingkas: `Pak, saya minta maaf atas tadi.`,
        artiHalus: `Pak, saya minta maaf sungguh-sungguh. Saya tidak bermaksud menyinggung, sebaiknya kita bicarakan dulu.`,
        lakukan: ["Pakai 'ambo' dan 'rundiang'.", "Jaga malu lawan bicara."],
        hindari: ["menegur langsung", "blak-blakan", "menyudutkan"]
      }
    })
  },
  {
    id: "enggan",
    cocok: (s) => /(indak|indk|ndak|tak)\s+(nio|mau)|tidak mau|enggan|maleh|malas/.test(s),
    bentuk: (k) => {
      const d = bakuDetail(k.detail) || "itu";
      return pilihTeks(k, {
        "Kato Mandaki": {
          ringkas: `${k.sapaan}, ambo indak nio ${d} yo.`,
          halus: `Ampun ${k.sapaan}, ambo indak nio ${d}. Buliah ambo rundiang dulu jo ${k.sapaan} tantang alasannyo?`,
          artiRingkas: `${k.sapaan}, saya tidak mau ${d} ya.`,
          artiHalus: `Mohon ${k.sapaan}, saya tidak mau ${d}. Boleh saya bicarakan dulu alasannya dengan ${k.sapaan}?`,
          lakukan: ["Ganti 'aden' dengan 'ambo'.", "Pakai 'indak nio', bukan 'indk nio'."],
          hindari: ["'aden/indk/doh' karena gaul", "langsung memutuskan tanpa rundiang", "nada membantah"]
        },
        "Kato Manurun": {
          ringkas: `Nak, sanak indak nio ${d}? Cubo kabari ambo alasannyo yo.`,
          halus: `Nak, ambo nio danga alasan sanak tantang ${d}. Cubo mangecek elok-elok yo.`,
          artiRingkas: `Nak, kamu tidak mau ${d}? Kabari saya alasannya ya.`,
          artiHalus: `Nak, saya ingin mendengar alasanmu tentang ${d}. Katakan dengan baik ya.`,
          lakukan: ["Pakai 'Nak' dan 'sanak'.", "Minta alasan dengan lembut."],
          hindari: ["membentak", "meremehkan", "menghakimi"]
        },
        "Kato Mandata": {
          ringkas: `${k.sapaan}, awak indak nio ${d} yo. Kito rundiang dulu.`,
          halus: `${k.sapaan}, awak indak nio ${d}. Yoklah kito bicarakan elok-elok dulu, sanak.`,
          artiRingkas: `${k.sapaan}, saya tidak mau ${d} ya. Kita bicarakan dulu.`,
          artiHalus: `${k.sapaan}, saya tidak mau ${d}. Yuk kita bicarakan baik-baik dulu, teman.`,
          lakukan: ["Pakai 'awak' dan 'kito rundiang'.", "Diskusikan alasan tanpa menghakimi."],
          hindari: ["memaksa", "menghina", "terlalu kasar"]
        },
        "Kato Malereng": {
          ringkas: `Amak, ambo indak nio ${d}.`,
          halus: `Amak, ambo indak nio ${d}. Buliah kito rundiang dulu jo caro nan elok?`,
          artiRingkas: `Pak, saya tidak mau ${d}.`,
          artiHalus: `Pak, saya tidak mau ${d}. Boleh kita bicarakan dulu dengan cara yang baik?`,
          lakukan: ["Pakai 'ambo' dan 'rundiang'.", "Jaga perasaan lawan bicara."],
          hindari: ["terang-terangan", "blak-blakan", "menyudutkan"]
        }
      });
    }
  },
  {
    id: "menolak",
    cocok: (s) => /(menolak|tolak|ndak bisa|tidak bisa|alun bisa)/.test(s),
    bentuk: (k) => pilihTeks(k, {
      "Kato Mandaki": {
        ringkas: `${k.sapaan}, ambo hargoi bana tawarannyo. Kali ko ambo alun bisa.`,
        halus: `Ampun ${k.sapaan}, tarimo kasih alah diajak. Ambo hargoi bana, cuma kali ko ambo alun bisa ikuik. Mudah-mudahan lain wakatu ambo bisa basamo.`,
        artiRingkas: `${k.sapaan}, saya sangat menghargai tawarannya. Kali ini saya belum bisa.`,
        artiHalus: `Mohon ${k.sapaan}, terima kasih sudah diajak. Saya sangat menghargainya, namun kali ini saya belum bisa ikut. Semoga lain waktu saya bisa bersama.`,
        lakukan: ["Hargai ajakan sebelum menolak.", "Pakai 'alun bisa'."],
        hindari: ["penolakan tanpa sapaan", "'den/awak'", "alasan menyudutkan"]
      },
      "Kato Manurun": {
        ringkas: `Nak, ambo hargoi niat sanak. Kali ko ambo alun bisa.`,
        halus: `Nak, ambo tarimo kasih ateh niat sanak. Cubo pikiaan dulu, lain wakatu ambo ikuik yo.`,
        artiRingkas: `Nak, saya menghargai niatmu. Kali ini saya belum bisa.`,
        artiHalus: `Nak, saya terima kasih atas niatmu. Pikirkan dulu ya, lain waktu saya ikut.`,
        lakukan: ["Hargai niat anak.", "Gunakan 'cubo' dan 'yo'."],
        hindari: ["membentak", "meremehkan", "kata kotor"]
      },
      "Kato Mandata": {
        ringkas: `${k.sapaan}, bana juo ajakan kau. Tapi kali ko awak alun bisa.`,
        halus: `${k.sapaan}, awak hargoi bana ajakan kau. Cuma kali ko awak alun bisa. Lain wakatu kito cari wakatu yo.`,
        artiRingkas: `${k.sapaan}, ajakanmu bagus juga. Tapi kali ini saya belum bisa.`,
        artiHalus: `${k.sapaan}, saya sangat menghargai ajakanmu. Cuma kali ini saya belum bisa. Lain waktu kita cari waktu, ya.`,
        lakukan: ["Hargai dulu ajakan kawan.", "Pakai 'awak' dan 'yoklah'."],
        hindari: ["memaksa", "menghina", "terlalu kasar"]
      },
      "Kato Malereng": {
        ringkas: `Amak, ambo hargoi niaik elok tu. Cuma kali ko ambo alun bisa.`,
        halus: `Amak, ambo hargoi bana niaik Amak. Indak ambo manolak, cuma eloknyo kito pikiaan basamo dulu.`,
        artiRingkas: `Pak, saya menghargai niat baik itu. Cuma kali ini saya belum bisa.`,
        artiHalus: `Pak, saya sangat menghargai niat Bapak. Saya tidak menolak, sebaiknya kita pertimbangkan bersama dulu.`,
        lakukan: ["Hindari penolakan langsung.", "Pakai 'eloknyo kito pikiaan basamo'."],
        hindari: ["terang-terangan", "menyudutkan", "menegur di depan umum"]
      }
    })
  },
  {
    id: "padanan",
    cocok: (s) => /(padanan|gaul|artikan|terjemah|bahasa minang)/.test(s),
    bentuk: (k) => pilihTeks(k, {
      "Kato Mandaki": {
        ringkas: `${k.sapaan}, bantu ambo carian kato Minang nan sopan untuak mangecek ko.`,
        halus: `Ampun ${k.sapaan}, ambo nio baraja mangecek Minang nan elok. Buliah ${k.sapaan} tunjuakan kato nan labiah sopan?`,
        artiRingkas: `${k.sapaan}, bantu saya carikan kata Minang yang sopan untuk mengatakan ini.`,
        artiHalus: `Mohon ${k.sapaan}, saya ingin belajar berbicara Minang yang baik. Boleh ${k.sapaan} tunjukkan kata yang lebih sopan?`,
        lakukan: ["Nyatakan sedang belajar.", "Minta dengan 'buliah'."],
        hindari: ["mengira gaul itu benar", "menyuruh tanpa permisi", "'den/awak'"]
      },
      "Kato Manurun": {
        ringkas: `Nak, cubo carian kato Minang nan elok untuak mangecek ko.`,
        halus: `Nak, ambo nio baraja mangecek Minang nan sopan. Cubo tunjukan kato nan labiah elok yo.`,
        artiRingkas: `Nak, carikan kata Minang yang baik untuk mengatakan ini.`,
        artiHalus: `Nak, saya ingin belajar berbicara Minang yang sopan. Tunjukkan kata yang lebih baik, ya.`,
        lakukan: ["Gunakan 'cubo' dan 'yo'.", "Ajak anak belajar."],
        hindari: ["membentak", "meremehkan", "kata kotor"]
      },
      "Kato Mandata": {
        ringkas: `${k.sapaan}, bantu awak cari kato Minang nan elok yo.`,
        halus: `${k.sapaan}, awak nio baraja mangecek Minang nan sopan. Kalau kau tau, tunjukan yo.`,
        artiRingkas: `${k.sapaan}, bantu saya cari kata Minang yang baik, ya.`,
        artiHalus: `${k.sapaan}, saya mau belajar berbicara Minang yang sopan. Kalau kamu tahu, tunjukkan ya.`,
        lakukan: ["Pakai 'awak' dan 'yo'.", "Diskusi setara."],
        hindari: ["menghina", "memaksa", "sombong"]
      },
      "Kato Malereng": {
        ringkas: `Amak, buliah ambo minta padanan kato Minang nan elok?`,
        halus: `Amak, ambo nio baraja mangecek nan sopan. Buliah kito rundiang caro manyampaiannyo?`,
        artiRingkas: `Pak, boleh saya minta padanan kata Minang yang baik?`,
        artiHalus: `Pak, saya ingin belajar berbicara yang sopan. Boleh kita bicarakan cara menyampaikannya?`,
        lakukan: ["Pakai 'ambo' dan 'rundiang'.", "Jaga kesan musyawarah."],
        hindari: ["terlalu blak-blakan", "menyudutkan", "menegur langsung"]
      }
    })
  }
];

const LAWAN_SITUASI: { pola: RegExp; nama: string }[] = [
  { pola: /kakek|datuk/, nama: "Kakek" },
  { pola: /nenek/, nama: "Nenek" },
  { pola: /mamak/, nama: "Mamak" },
  { pola: /\bmak\b/, nama: "Mamak" },
  { pola: /ibu|emak|amak/, nama: "Ibu" },
  { pola: /bapak|apak|ayah/, nama: "Bapak" },
  { pola: /mertua|mintuo/, nama: "Mintuo" },
  { pola: /adik|kemenakan/, nama: "Adik" },
  { pola: /kawan|teman|sebaya/, nama: "Kawan sebaya" }
];

function lawanEfektif(body: Req) {
  const s = normalize(body.situasi);
  const l = normalize(body.lawanBicara);
  const disebut = s.match(/(?:kepada|pada|dengan|ke)\s+([a-z]+)/);
  if (disebut && disebut[1] && l.includes(disebut[1])) return body.lawanBicara;
  for (const item of LAWAN_SITUASI) {
    if (item.pola.test(s) && !item.pola.test(l)) return item.nama;
  }
  return body.lawanBicara;
}

function sapaanTopik(s: string, sapaan: string) {
  const m = s.match(/(?:kabar|batanyo|tanya|menanyakan)\s+(?:kabar\s+)?(kakek|datuk|nenek|mamak|ibu|emak|amak|bapak|apak|ayah|adik|kawan|teman|uni|uda|guru)/);
  if (!m || !m[1]) return sapaan;
  return LAWAN_SITUASI.find((item) => item.pola.test(m[1]))?.nama || sapaan;
}

function susunHasil(body: Req, target: KatoType, id: string, teks: KurasiTeks, lawan = body.lawanBicara): TanyoOut {
  const rule = KATO_NAN_AMPEK.find((k) => k.name === target) || KATO_NAN_AMPEK[0];
  const p = pickPetatah(`${body.situasi} ${lawan} ${id}`);
  const kosa = findKosakata(`${teks.ringkas} ${teks.halus}`);
  const kosaTerbuka = findOpenLexicon(`${teks.ringkas} ${teks.halus}`, 5);
  const rujukan = [`${SOURCE_KATO_NAN_AMPEK.label} | ${SOURCE_KATO_NAN_AMPEK.url}`];
  if (kosaTerbuka.length) rujukan.push("MinangNLP, kamus Minangkabau–Indonesia (Koto & Koto, PACLIC 2020; MIT) | https://github.com/fajri91/minangNLP");
  const kosaDefault = [
    { kata: rule.logat.split(",")[0]?.trim() || "ambo", arti: "bentuk tutur khas Kato Nan Ampek", catatan: `Dipakai untuk ${target}.` },
    { kata: "elok", arti: "baik", catatan: "Penutup yang merendah." }
  ];
  return {
    target_kato: target,
    alasan_kato: `Lawan bicara "${lawan}" menuntut ${target}: ${rule.ciri}`,
    opsi_kalimat: [
      { tipe: "Ringkas (Chat WA)", teks_minang: teks.ringkas, fonetik_baca: fonetikSimple(teks.ringkas), arti_indonesia: teks.artiRingkas },
      { tipe: "Halus (Lisan)", teks_minang: teks.halus, fonetik_baca: fonetikSimple(teks.halus), arti_indonesia: teks.artiHalus }
    ],
    kosakata_kunci: [
      ...kosa.map((k) => ({ kata: k.kata, arti: k.arti, catatan: k.catatan })),
      ...kosaTerbuka.map((k) => ({ kata: k.minang, arti: k.indonesia, catatan: "Padanan dari kamus terbuka MinangNLP; arti kata dapat berubah menurut konteks." }))
    ].concat(kosa.length || kosaTerbuka.length ? [] : kosaDefault).slice(0, 5),
    do_dont: { lakukan: teks.lakukan, hindari: teks.hindari },
    petatah_petitih: { teks: p.teks, makna: p.makna },
    rujukan,
    sumber: `Kurasi lokal: contoh untuk ${id}`
  };
}

function intentKurasi(body: Req): TanyoOut | null {
  const s = normalize(body.situasi);
  const intent = INTEN_KURASI.find((i) => i.cocok(s));
  if (!intent) return null;
  const lawan = lawanEfektif(body);
  const target = normalizeKatoName(guessKato(lawan));
  const sapaan = sapaanDari(target, lawan);
  const k: Konteks = {
    target,
    sapaan,
    diri: diriDari(target),
    detail: ambilDetail(s),
    topikOrang: sapaanTopik(s, sapaan),
    s
  };
  return susunHasil(body, target, intent.id, intent.bentuk(k), lawan);
}

function fallback(body: Req): TanyoOut {
  const terkurasi = intentKurasi(body);
  if (terkurasi) return terkurasi;
  const lawan = lawanEfektif(body);
  const target = normalizeKatoName(guessKato(lawan));
  const s = normalize(body.situasi);
  const sapaan = sapaanDari(target, lawan);
  const k: Konteks = { target, sapaan, diri: diriDari(target), detail: ambilDetail(s), topikOrang: sapaanTopik(s, sapaan), s };
  const topik = detailMinang(k.detail) || "maksud";
  const teks: KurasiTeks = pilihTeks(k, {
    "Kato Mandaki": {
      ringkas: `Ampun ${k.sapaan}, ambo nio manyampaikan ${topik} jo elok.`,
      halus: `Ampun ${k.sapaan}, sabalun jo sasudahnyo ambo mintak maaf. Baa kok ambo manyampaikan ${topik} jo elok?`,
      artiRingkas: `Mohon ${k.sapaan}, saya ingin menyampaikan ${topik} dengan baik.`,
      artiHalus: `Mohon ${k.sapaan}, sebelum dan sesudahnya saya minta maaf. Bagaimana kalau saya menyampaikan ${topik} dengan baik?`,
      lakukan: ["Awali dengan sapaan hormat.", "Pakai 'ambo' dan 'elok'."],
      hindari: ["'den/awak'", "tanpa sapaan", "nada menuntut"]
    },
    "Kato Manurun": {
      ringkas: `Nak, cubo danga ${topik} jo elok yo.`,
      halus: `Nak, ambo nio manyampaikan ${topik}. Cubo danga elok-elok yo.`,
      artiRingkas: `Nak, dengarkan ${topik} dengan baik ya.`,
      artiHalus: `Nak, saya ingin menyampaikan ${topik}. Dengarkan baik-baik ya.`,
      lakukan: ["Gunakan 'Nak' dan 'cubo'.", "Kalimat pendek dan hangat."],
      hindari: ["membentak", "meremehkan", "kata kotor"]
    },
    "Kato Mandata": {
      ringkas: `${k.sapaan}, awak nio manyampaikan ${topik} jo elok.`,
      halus: `${k.sapaan}, awak nio manyampaikan ${topik}. Yoklah danga dulu yo, sanak.`,
      artiRingkas: `${k.sapaan}, saya mau menyampaikan ${topik} dengan baik.`,
      artiHalus: `${k.sapaan}, saya mau menyampaikan ${topik}. Yuk dengarkan dulu ya, teman.`,
      lakukan: ["Pakai 'awak' dan 'yoklah'.", "Akrab tapi saling menghargai."],
      hindari: ["menghina", "memaksa", "terlalu kasar"]
    },
    "Kato Malereng": {
      ringkas: `Amak, buliah ambo manyampaikan ${topik}?`,
      halus: `Amak, ambo nio manyampaikan ${topik}. Eloknyo kito rundiang dulu basamo.`,
      artiRingkas: `Pak, boleh saya menyampaikan ${topik}?`,
      artiHalus: `Pak, saya ingin menyampaikan ${topik}. Sebaiknya kita bicarakan dulu bersama.`,
      lakukan: ["Pakai 'ambo' dan 'rundiang'.", "Jaga malu lawan bicara."],
      hindari: ["terlalu blak-blakan", "menyudutkan", "menegur langsung"]
    }
  });
  return susunHasil(body, target, "umum", teks, lawan);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Req;
    if (!body.situasi?.trim()) return NextResponse.json({ error: "Situasi kosong" }, { status: 400 });
    const level = body.level === "fasih" ? "fasih" : "pemula";

    const bodyEfektif = { ...body, lawanBicara: lawanEfektif(body) };

    if (detectAbusiveLanguage(bodyEfektif.situasi).length) {
      return NextResponse.json(tanggapiKataKasar(bodyEfektif));
    }

    if (inginBeliDariNenek(bodyEfektif)) {
      return NextResponse.json(beliDariNenekHasil(bodyEfektif));
    }

    const terkurasi = intentKurasi(bodyEfektif);
    if (terkurasi && !bodyEfektif.konteksTambahan?.trim()) {
      return NextResponse.json(terkurasi);
    }

    const openLexiconMatches = findOpenLexicon(`${bodyEfektif.situasi} ${bodyEfektif.konteksTambahan || ""}`, 8);
    const openLexiconContext = openLexiconMatches.length
      ? `\n\nPETUNJUK KOSA KATA DARI KAMUS TERBUKA (hanya padanan kata; bukan aturan sopan santun atau tafsir adat):\n${openLexiconMatches.map((entry) => `- ${entry.minang} = ${entry.indonesia}`).join("\n")}`
      : "";
    const system = `Kamu adalah "KatoKito", asisten etika tutur Minangkabau (Mamak Digital).
Tugas: hasilkan kalimat Minang yang sopan sesuai Kato Nan Ampek untuk situasi nyata pengguna (fokus: anak muda & perantau; wisatawan sebagai bonus).

ATURAN WAJIB:
1. Gunakan HANYA pengetahuan dari KONTEKS KURASI (disusun dari rujukan Kamus Minangkabau-Indonesia Balai Bahasa Sumbar, KBBI, Kato Nan Ampek/petatah-petitih LKAAM-BAM, dan rujukan logat/gaya bahasa Minang "${SUMBER_LOGAT.judul}" ? ${SUMBER_LOGAT.url}). DILARANG mengarang petatah-petitih baru.
2. Bahasa Minang harus natural (bukan terjemahan kaku). Pakai partikel wajar: yo, lah, kok, se, ndak/indak, alah, ka, di, untuak.
3. Pilih target_kato sesuai lawan bicara: orang tua/mamak/tetua/guru -> Kato Mandaki; adik/anak -> Kato Manurun; kawan sebaya -> Kato Mandata; mertua/besan/sumando/penghulu -> Kato Malereng.
4. Beri 2 opsi: "Ringkas (Chat WA)" (singkat, tetap sopan) dan "Halus (Lisan)" (lebih lengkap, sangat hormat).
5. Setiap opsi WAJIB punya "fonetik_baca" (cara baca sederhana untuk pemula, pisah suku kata natural, pertahankan ejaan Minang tapi mudah dibaca).
6. kosakata_kunci 3-5 item: kata Minang penting dari kalimatmu, dengan arti dan catatan etika pakainya (makna sesuai kamus/kurasi).
7. do_dont: 2 lakukan, 2-3 hindari (singkat, spesifik untuk situasi ini).
8. petatah_petitih.teks HARUS persis salah satu dari daftar kurasi.
9. Keluarkan HANYA JSON valid.

KONTEKS KURASI:
${RAG_CONTEXT}${openLexiconContext}

Jika istilah Minang atau fakta budaya tidak ada di kurasi lokal, jangan menebak atau membuat klaim baru. Gunakan bahasa Indonesia untuk bagian yang belum terverifikasi. Jangan mengarang pituah; teks pituah wajib persis dari daftar kurasi.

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

    const prompt = `Situasi: ${bodyEfektif.situasi}\nLawan bicara: ${bodyEfektif.lawanBicara}\nSaluran: ${bodyEfektif.saluran}\nKonteks tambahan dari pengguna: ${bodyEfektif.konteksTambahan?.trim().slice(0, 500) || "tidak ada"}\nMode pengguna: ${level}\n\nGunakan konteks tambahan hanya untuk menyesuaikan isi dan nada kalimat. Jangan menambahkan fakta yang tidak diberikan. Buat respons JSON.`;
    const generated = await callGeminiJSON(
      `${system}\nGunakan hanya konteks kurasi lokal yang tersedia; jangan melakukan pencarian web atau menambah klaim budaya yang tidak didukung konteks.`,
      prompt
    );
    const out = generated as TanyoOut | null;

    if (out && Array.isArray(out.opsi_kalimat) && out.opsi_kalimat.length >= 2) {
      out.target_kato = normalizeKatoName(guessKato(bodyEfektif.lawanBicara));
      const rule = KATO_NAN_AMPEK.find((k) => k.name === out.target_kato) || KATO_NAN_AMPEK[0];
      out.alasan_kato = `Lawan bicara "${bodyEfektif.lawanBicara}" dipetakan ke ${out.target_kato}: ${rule.ciri}`;
      out.opsi_kalimat = out.opsi_kalimat.slice(0, 2).map((o) => ({
        tipe: o.tipe,
        teks_minang: o.teks_minang,
        fonetik_baca: o.fonetik_baca || fonetikSimple(o.teks_minang || ""),
        arti_indonesia: o.arti_indonesia
      }));
      const petatahText = validPetatah(out.petatah_petitih?.teks || "", `${bodyEfektif.situasi} ${bodyEfektif.lawanBicara} ${out.target_kato}`);
      const petatah = PETATAH_PETITIH.find((item) => normalize(item.teks) === normalize(petatahText)) || pickPetatah(bodyEfektif.situasi);
      out.petatah_petitih = { teks: petatah.teks, makna: petatah.makna };
      const fromText = findKosakata(out.opsi_kalimat.map((o) => o.teks_minang).join(" "));
      const openFromText = findOpenLexicon(out.opsi_kalimat.map((o) => o.teks_minang).join(" "), 5);
      out.kosakata_kunci = [
        ...fromText.map((k) => ({ kata: k.kata, arti: k.arti, catatan: k.catatan })),
        ...openFromText.map((k) => ({ kata: k.minang, arti: k.indonesia, catatan: "Padanan dari kamus terbuka MinangNLP; arti kata dapat berubah menurut konteks." }))
      ].slice(0, 5);
      out.do_dont = {
        lakukan: (out.do_dont?.lakukan?.length ? out.do_dont.lakukan : rule.contoh.slice(0, 2)).slice(0, 2),
        hindari: (out.do_dont?.hindari?.length ? out.do_dont.hindari : rule.hindari.slice(0, 3)).slice(0, 3)
      };
      out.rujukan = [`${SOURCE_KATO_NAN_AMPEK.label} | ${SOURCE_KATO_NAN_AMPEK.url}`];
      if (openLexiconMatches.length || openFromText.length) out.rujukan.push("MinangNLP, kamus Minangkabau–Indonesia (Koto & Koto, PACLIC 2020; MIT) | https://github.com/fajri91/minangNLP");
      out.sumber = "AI + kurasi lokal; tanpa pencarian web";
      return NextResponse.json(out);
    }

    const local = isMamakLawan(bodyEfektif.lawanBicara)
      ? mamakHasil(bodyEfektif, getMamakTemplate(bodyEfektif.situasi))
      : fallback(bodyEfektif);
    local.sumber = "Fallback lokal: Gemini tidak merespons; hasil memakai aturan dan kurasi lokal";
    return NextResponse.json(local);
  } catch {
    return NextResponse.json({ error: "Gagal membuat saran" }, { status: 500 });
  }
}

