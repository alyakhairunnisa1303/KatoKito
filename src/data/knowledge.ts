export type KatoType = "Kato Mandaki" | "Kato Manurun" | "Kato Mandata" | "Kato Malereng";

export interface KatoRule {
  name: KatoType;
  label: string;
  kepada: string;
  ciri: string;
  logat: string;
  contoh: string[];
  hindari: string[];
}

export const KATO_NAN_AMPEK: KatoRule[] = [
  {
    name: "Kato Mandaki",
    label: "Kato Mandaki",
    kepada: "Kepada orang yang lebih tua/dituakan: orang tua, mamak, guru, tetua.",
    ciri: "Merendah, hormat, banyak permisi. Pakai 'ambo' untuk diri sendiri dan panggilan hormat (Mak/Uda/Uni/Pak/Buk).",
    logat: "ambo, ampun, mohon, buliah, Mak/Mamak/Uda/Uni, tarimo kasih, saketek, yo, ndak/indak",
    contoh: [
      "Ampun Mamak, buliah ambo batanyo saketek?",
      "Tarimo kasih banyak yo Mak atas bantuannyo ka ambo.",
      "Mohon maaf Uda, ambo talabek tibo."
    ],
    hindari: ["waang/kau/ang ke yang lebih tua", "den/aden untuk diri sendiri saat mandaki", "menyuruh tanpa 'buliah'", "nada menantang"]
  },
  {
    name: "Kato Manurun",
    label: "Kato Manurun",
    kepada: "Kepada yang lebih muda: anak, kemenakan, adik.",
    ciri: "Lembut, membimbing, menyayangi. Kalimat pendek, ajakan, bukan bentakan.",
    logat: "Nak/Dik/sanak, cubo, yo, jan, elok-elok, ingek, sayang",
    contoh: [
      "Nak, cubo mangecek elok-elok jo Amak yo.",
      "Dik, jan lamo bana di jalan, kabari ambo yo.",
      "Sanak, danga dulu panjalehan mamak ko."
    ],
    hindari: ["menghina", "membentak kasar", "meremehkan perasaan", "kata kotor"]
  },
  {
    name: "Kato Mandata",
    label: "Kato Mandata",
    kepada: "Kepada teman sebaya/kawan setara.",
    ciri: "Akrab, luwes, setara. Boleh 'awak/aden' dan 'ang/kau' sesama, tetap sopan.",
    logat: "awak/aden/ambo, ang/kau (sebaya), yok, lah, se, bana, sanak",
    contoh: [
      "Yoklah kito karajoan dulu tugas ko, sanak.",
      "Bana juo kau, tapi jan lupo wakatu yo.",
      "Eh, ba'a kaba? Lamo ndak basuo."
    ],
    hindari: ["menghina/merendahkan", "memaksa", "kasar menyakiti", "sombong"]
  },
  {
    name: "Kato Malereng",
    label: "Kato Malereng",
    kepada: "Kepada yang disegani karena hubungan adat/keluarga: sumando-mintuo, besan, penghulu.",
    ciri: "Berkias, halus, menjaga malu. Hindari menolak/menegur langsung; pakai 'wak ambo' dan ajakan rundiang.",
    logat: "wak ambo, Amak/Apak, mohon, badao, rundiang, indak/ndak, eloknyo, buliah kito",
    contoh: [
      "Mohon Amak, buliah kito rundiang dulu jo sanak-sanak?",
      "Iyo Amak, rancak bana. Wak ambo cuma badao, eloknyo langkah kito ukur dulu.",
      "Indak wak ambo manolak, cuma eloknyo kito pikiaan basamo."
    ],
    hindari: ["menolak terang-terangan", "menegur di depan umum", "bahasa kasar", "terlalu blak-blakan"]
  }
];

export interface PetatahPetitih {
  id: string;
  teks: string;
  arti: string;
  makna: string;
  konteks: string[];
}

export const PETATAH_PETITIH: PetatahPetitih[] = [
  { id: "p1", teks: "Bajalan paliharo kaki, bakato paliharo lidah.", arti: "Berjalan peliharalah kaki, berbicara peliharalah lidah.", makna: "Berhati-hati dalam bertindak dan bertutur kata.", konteks: ["umum", "sopan", "mandaki", "manurun", "mandata", "malereng"] },
  { id: "p2", teks: "Dima bumi dipijak, disinan langik dijunjuang.", arti: "Di mana bumi dipijak, di situ langit dijunjung.", makna: "Hormati adat dan aturan tempat kita berada.", konteks: ["adat", "perantauan", "mandaki", "malereng"] },
  { id: "p3", teks: "Alam takambang jadi guru.", arti: "Alam terkembang menjadi guru.", makna: "Belajar dari alam dan pengalaman sebagai pedoman hidup.", konteks: ["nasihat", "belajar", "manurun", "umum"] },
  { id: "p4", teks: "Anak dipangku, kemenakan dibimbiang.", arti: "Anak dipangku, kemenakan dibimbing.", makna: "Laki-laki Minang wajib mendidik anak dan membimbing kemenakan.", konteks: ["keluarga", "mamak", "mandaki", "manurun", "tanggung jawab"] },
  { id: "p5", teks: "Kamanakan barajo ka mamak, mamak barajo ka pangulu.", arti: "Kemenakan belajar ke mamak, mamak belajar ke penghulu.", makna: "Ada jenjang belajar dan hormat dalam adat.", konteks: ["mandaki", "keluarga", "mamak", "adat"] },
  { id: "p6", teks: "Tatak kayu manjadi arang, tatak kato manjadi bana.", arti: "Tetak kayu menjadi arang, tatak kata menjadi benar.", makna: "Ucapan harus dipikirkan karena punya akibat dan tanggung jawab.", konteks: ["sopan", "mandata", "nasihat", "umum"] },
  { id: "p7", teks: "Raso dibao naiak, pareso dibao turun.", arti: "Rasa dibawa naik, perasaan dibawa turun.", makna: "Gunakan empati: pahami perasaan lawan bicara sesuai posisi.", konteks: ["mandaki", "manurun", "malereng", "sopan"] },
  { id: "p8", teks: "Kato mandaki, kato manurun, kato mandata, kato malereng.", arti: "Kata mendaki, menurun, mendatar, melereng.", makna: "Empat cara bertutur Minang sesuai kepada siapa kita bicara.", konteks: ["umum", "aturan", "mandaki", "manurun", "mandata", "malereng"] },
  { id: "p9", teks: "Saciok bak ayam, sadanciang bak basi.", arti: "Seciok bak ayam, sedanciang bak besi.", makna: "Kesepakatan dan kebersamaan harus dijaga; jangan berbeda sendiri.", konteks: ["mandata", "musyawarah", "keluarga"] },
  { id: "p10", teks: "Alun takilek alah takalam.", arti: "Belum berkedip sudah tenggelam.", makna: "Menasihati dengan halus agar yang dinasihati tidak tersinggung.", konteks: ["malereng", "nasihat", "halus"] },
  { id: "p11", teks: "Bulek aia dek pambuluah, bulek kato dek mufakat.", arti: "Bulat air karena pembuluh, bulat kata karena mufakat.", makna: "Keputusan baik lahir dari musyawarah.", konteks: ["mandata", "musyawarah", "keluarga", "adat"] },
  { id: "p12", teks: "Nan elok dek awak, katuju dek urang.", arti: "Yang baik bagi kita, disukai orang.", makna: "Pilih perkataan yang enak didengar dan tidak menyakiti.", konteks: ["sopan", "mandata", "umum"] },
  { id: "p13", teks: "Syarak mangato adat mamakai.", arti: "Syarak mengatakan adat memakai.", makna: "Adat Minang berjalan selaras dengan nilai agama/syarak.", konteks: ["adat", "nasihat", "umum"] },
  { id: "p14", teks: "Indak lapuak dek hujan, indak lakang dek paneh.", arti: "Tidak lapuk oleh hujan, tidak lekang oleh panas.", makna: "Nilai adat yang baik tetap abadi.", konteks: ["adat", "nasihat", "umum"] },
  { id: "p15", teks: "Aia di galeh minta diminum, nasi di pinggan minta dimakan.", arti: "Air di gelas minta diminum, nasi di piring minta dimakan.", makna: "Menyampaikan maksud secara tersirat dan sopan.", konteks: ["malereng", "kiasan", "sopan"] },
  { id: "p16", teks: "Bak manatiang minyak panuah.", arti: "Seperti menatang minyak penuh.", makna: "Menjaga sikap dan tutur kata dengan sangat hati-hati.", konteks: ["mandaki", "malereng", "sopan"] },
  { id: "p17", teks: "Maangkek batang tarandam.", arti: "Mengangkat batang terendam.", makna: "Membantu memulihkan harkat/masalah keluarga dengan bijak.", konteks: ["keluarga", "mamak", "nasihat"] },
  { id: "p18", teks: "Malu surang malu basamo.", arti: "Malu sendiri malu bersama.", makna: "Menjaga perilaku karena aib/kehormatan menyangkut keluarga bersama.", konteks: ["keluarga", "nasihat", "manurun", "mandaki"] },
  { id: "p19", teks: "Duduak samo randah, tagak samo tinggi.", arti: "Duduk sama rendah, berdiri sama tinggi.", makna: "Setara dalam martabat; berbicara dengan saling menghargai.", konteks: ["mandata", "musyawarah", "umum"] },
  { id: "p20", teks: "Jan manyemba urang jo lidah.", arti: "Jangan menyembah/menyakiti orang dengan lidah.", makna: "Jangan melukai orang lain lewat ucapan tajam.", konteks: ["sopan", "mandata", "manurun", "umum"] }
];

export function pickPetatah(context: string): PetatahPetitih {
  const ctx = context.toLowerCase();
  const match = PETATAH_PETITIH.filter((p) => p.konteks.some((k) => ctx.includes(k)));
  const pool = match.length > 0 ? match : PETATAH_PETITIH;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function buildKnowledgeContext(): string {
  const kato = KATO_NAN_AMPEK.map(
    (k) => `- ${k.name} (${k.kepada}) Ciri: ${k.ciri} Logat: ${k.logat} Contoh: ${k.contoh.join(" | ")} Hindari: ${k.hindari.join(", ")}`
  ).join("\n");
  const petitih = PETATAH_PETITIH.map((p) => `- "${p.teks}" — Arti: ${p.arti} Makna: ${p.makna}`).join("\n");
  return `KATO NAN AMPEK:\n${kato}\n\nPETATAH-PETITIH KURASI (pilih yang paling relevan, JANGAN mengarang pepatah baru):\n${petitih}`;
}

export function normalizeKatoName(name: string): KatoType {
  const n = name.toLowerCase();
  if (n.includes("manurun")) return "Kato Manurun";
  if (n.includes("mandata")) return "Kato Mandata";
  if (n.includes("malereng") || n.includes("malereang")) return "Kato Malereng";
  return "Kato Mandaki";
}
