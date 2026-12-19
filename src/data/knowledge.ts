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
    kepada: "Kepada orang yang lebih tua/dituakan: orang tua, mamak, nenek, niniak mamak, guru, tetua.",
    ciri: "Merendah, hormat, banyak permisi. Pakai 'ambo' untuk diri sendiri dan panggilan hormat (Mak/Mamak/Uda/Uni/Pak/Buk).",
    logat: "ambo, ampun, mohon, buliah, Mak/Mamak/Uda/Uni, tarimo kasih, saketek, yo, ndak/indak, maaf",
    contoh: [
      "Ampun Mamak, buliah ambo batanyo saketek?",
      "Ampun Mamak, tarimo kasih banyak ateh patolongannyo. Ambo tarimo budi Mamak jo sanang hati.",
      "Mohon maaf Uda, ambo talabek tibo."
    ],
    hindari: ["waang/kau/ang ke yang lebih tua", "den/aden untuk diri sendiri saat mandaki", "oi/woi/woy", "menyuruh tanpa 'buliah'", "nada menantang/menyela"]
  },
  {
    name: "Kato Manurun",
    label: "Kato Manurun",
    kepada: "Kepada yang lebih muda: anak, kemenakan, adik.",
    ciri: "Lembut, membimbing, menyayangi. Kalimat pendek, ajakan, bukan bentakan.",
    logat: "Nak/Dik/sanak, cubo, yo, jan, elok-elok, ingek, sayang, bia",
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
    ciri: "Akrab, luwes, setara. Boleh 'awak/aden' dan 'ang/kau' sesama, tetap saling menghargai.",
    logat: "awak/aden/ambo, ang/kau (sebaya), yok, lah, se, bana, sanak, rami-rami",
    contoh: [
      "Yoklah kito karajoan dulu tugas ko, sanak.",
      "Bana juo kau, tapi jan lupo wakatu yo.",
      "Eh, ba'a kaba? Lamo ndak basuo."
    ],
    hindari: ["menghina/merendahkan", "oi/woi/woy berlebihan", "memaksa", "kasar menyakiti", "sombong/merasa paling benar"]
  },
  {
    name: "Kato Malereng",
    label: "Kato Malereng",
    kepada: "Kepada yang disegani karena hubungan adat/keluarga: sumando-mintuo, besan, ipar, penghulu, tamu terhormat.",
    ciri: "Berkias, halus, menjaga malu. Hindari menolak/menegur langsung; gunakan satu kata ganti diri ('ambo') dan ajakan rundiang.",
    logat: "ambo, Amak/Apak, mohon, badoa, rundiang, indak/ndak, eloknyo, buliah kito, barangkali",
    contoh: [
      "Mohon Amak, buliah kito rundiang dulu jo sanak-sanak?",
      "Iyo Amak, rancak bana. Ambo cuma badoa, eloknyo langkah kito ukua dulu.",
      "Ambo indak manolak, cuma eloknyo kito pikiaan basamo."
    ],
    hindari: ["menolak terang-terangan", "menegur di depan umum", "bahasa kasar", "terlalu blak-blakan/menyudutkan"]
  }
];

export interface PetatahPetitih {
  id: string;
  teks: string;
  arti: string;
  makna: string;
  konteks: string[];
  rujukan: string;
  sumberUrl?: string;
  penjelasan?: string;
  variasi?: string[];
}

export interface Kosakata {
  kata: string;
  arti: string;
  kelas: "kata ganti" | "sapaan" | "kata kerja" | "kata sifat" | "partikel" | "ungkapan" | "kata benda";
  catatan: string;
  contoh?: string;
  cocokUntuk: KatoType[] | "umum";
}

export const SUMBER_LOGAT = {
  judul: "Gengsi Pakai Bahasa Minang di Forum Resmi? #Shorts",
  url: "https://youtube.com/shorts/zKNxLJlMuCI?si=oFdZLa-qxykFwpH8",
  catatan: "rujukan logat dan gaya bahasa Minang"
} as const;

export const SUMBER_RUJUKAN = [
  "Kamus Minangkabau-Indonesia (Balai Bahasa Provinsi Sumatera Barat, Kemendikbudristek)",
  "KBBI VI Daring (kosakata serapan/bersinggungan Minang)",
  "Kato Nan Ampek & petatah-petitih (rujukan adat LKAAM Sumbar / muatan lokal BAM)",
  "Alm. Idrus Hakimy Dt Rajo Panghulu (kumpulan petatah-petitih Minangkabau)",
  "Pariaman Today: Kumpulan Pepatah-Petitih Minangkabau (Alm. Idrus Hakimy Dt Rajo Panghulu)",
  "Kumparan: 143 Kosakata Bahasa Minang dalam KBBI (KBBI VI Daring)",
  "Koreksi pengguna: abak=ayah, atok=atap, ijau=hijau",
  `YouTube Shorts: ${SUMBER_LOGAT.judul} (${SUMBER_LOGAT.catatan}) — ${SUMBER_LOGAT.url}`
];

export const PETATAH_PETITIH: PetatahPetitih[] = [
  { id: "p1", teks: "Bajalan paliharo kaki, bakato paliharo lidah.", arti: "Berjalan peliharalah kaki, berbicara peliharalah lidah.", makna: "Berhati-hati dalam bertindak dan bertutur kata agar tidak melukai orang lain.", konteks: ["umum", "sopan", "mandaki", "manurun", "mandata", "malereng", "nasihat"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p2", teks: "Dima bumi dipijak, disinan langik dijunjuang.", arti: "Di mana bumi dipijak, di situ langit dijunjung.", makna: "Menghormati adat, aturan, dan kebiasaan di tempat kita berada.", konteks: ["adat", "perantauan", "mandaki", "malereng", "sopan"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p3", teks: "Alam takambang jadi guru.", arti: "Alam terkembang menjadi guru.", makna: "Belajar dari alam dan pengalaman hidup sebagai pedoman.", konteks: ["nasihat", "belajar", "manurun", "umum"], rujukan: "Falsafah Minangkabau (LKAAM/BAM)" },
  { id: "p4", teks: "Anak dipangku, kamanakan dibimbiang.", arti: "Anak dipangku, kemenakan dibimbing.", makna: "Tanggung jawab mamak/keluarga untuk mendidik anak dan membimbing kemenakan dengan kasih.", konteks: ["keluarga", "mamak", "mandaki", "manurun", "tanggung jawab"], rujukan: "Adat Minangkabau (LKAAM/BAM)" },
  { id: "p5", teks: "Kamanakan barajo ka mamak, mamak barajo ka pangulu.", arti: "Kemenakan beraja/berpegang kepada mamak, mamak berpegang kepada penghulu.", makna: "Ada jenjang rujukan dan tanggung jawab dalam keluarga/adat.", konteks: ["mandaki", "keluarga", "mamak", "adat"], rujukan: "Adat Minangkabau (LKAAM/BAM)" },
  { id: "p6", teks: "Tatak kayu manjadi arang, tatak kato manjadi bana.", arti: "Tetak kayu menjadi arang, tetak kata menjadi benar/kesepakatan.", makna: "Ucapan harus dipikirkan karena kata yang terucap membawa akibat dan tanggung jawab.", konteks: ["sopan", "mandata", "nasihat", "umum"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p7", teks: "Raso dibao naiak, pareso dibao turun.", arti: "Rasa dibawa naik, perasaan/periksa dibawa turun.", makna: "Gunakan empati: sesuaikan rasa dan pertimbangan dengan posisi lawan bicara.", konteks: ["mandaki", "manurun", "malereng", "sopan", "nasihat"], rujukan: "Petatah-petitih Kato Nan Ampek" },
  { id: "p8", teks: "Kato mandaki, kato manurun, kato mandata, kato malereng.", arti: "Kata mendaki, kata menurun, kata mendatar, kata melereng.", makna: "Ada empat cara bertutur dalam adat Minang sesuai kepada siapa kita berbicara.", konteks: ["umum", "aturan", "mandaki", "manurun", "mandata", "malereng"], rujukan: "Kato Nan Ampek (LKAAM/BAM)" },
  { id: "p9", teks: "Saciok bak ayam, sadanciang bak basi.", arti: "Seciok bak ayam, sedanciang bak besi.", makna: "Kesepakatan dan kebersamaan harus dijaga; seia sekata dalam bertindak.", konteks: ["mandata", "musyawarah", "keluarga"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p10", teks: "Alun takilek alah takalam.", arti: "Belum terkilat, sudah terkalam (tertulis/terpahami).", makna: "Peka membaca maksud atau keinginan sebelum semuanya diucapkan.", konteks: ["malereng", "nasihat", "halus", "sopan"], rujukan: "Prosiding Seminar Nasional Kebahasaan dan Kesastraan, Balai Bahasa Padang" },
  { id: "p11", teks: "Bulek aia dek pambuluah, bulek kato dek mufakat.", arti: "Bulat air karena pembuluh, bulat kata karena mufakat.", makna: "Keputusan yang baik lahir dari musyawarah/mufakat.", konteks: ["mandata", "musyawarah", "keluarga", "adat", "malereng"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p12", teks: "Nan elok dek awak, katuju dek urang.", arti: "Yang baik bagi kita, disukai pula oleh orang.", makna: "Pilihlah perkataan dan sikap yang baik agar diterima orang lain.", konteks: ["sopan", "mandata", "umum"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p13", teks: "Syarak mangato adat mamakai.", arti: "Syarak mengatakan, adat memakai/melaksanakan.", makna: "Adat Minangkabau berjalan selaras dengan ajaran agama (syarak).", konteks: ["adat", "nasihat", "umum"], rujukan: "Falsafah ABS-SBK (LKAAM)" },
  { id: "p14", teks: "Indak lapuak dek hujan, indak lakang dek paneh.", arti: "Tidak lapuk oleh hujan, tidak lekang oleh panas.", makna: "Nilai adat dan kebenaran yang baik tidak berubah oleh keadaan.", konteks: ["adat", "nasihat", "umum"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p15", teks: "Nasi alah manjadi bubua.", arti: "Nasi sudah menjadi bubur.", makna: "Sesuatu sudah terjadi/terlanjur; fokus pada perbaikan dengan bijak.", konteks: ["nasihat", "manurun", "mandata", "umum"], rujukan: "Ungkapan/pepatah umum" },
  { id: "p16", teks: "Bak manatiang minyak panuah.", variasi: ["bak manatiang minyak panuah", "seperti menating minyak penuh", "bagai menating minyak penuh"], arti: "Seperti membawa atau menatang wadah berisi minyak sampai penuh; sedikit goyah, minyak dapat tumpah.", makna: "Menangani seseorang, pekerjaan, atau keadaan penting dengan hati-hati dan cermat agar tidak menimbulkan masalah.", konteks: ["mandaki", "malereng", "sopan", "nasihat"], rujukan: "Jurnal Filsafat UGM, Vol. 27 No. 1 (2017), hlm. 10" },
  { id: "p17", teks: "Maangkek batang tarandam.", arti: "Mengangkat batang terendam.", makna: "Berusaha memulihkan harkat, nama baik, atau persoalan keluarga dengan bijak.", konteks: ["keluarga", "mamak", "nasihat", "adat"], rujukan: "Adat Minangkabau (LKAAM/BAM)" },
  { id: "p18", teks: "Malu surang malu basamo.", arti: "Malu sendiri malu bersama.", makna: "Menjaga perilaku karena kehormatan atau aib menyangkut keluarga/kaum bersama.", konteks: ["keluarga", "nasihat", "manurun", "mandaki", "adat"], rujukan: "Adat Minangkabau (LKAAM/BAM)" },
  { id: "p19", teks: "Duduak samo randah, tagak samo tinggi.", arti: "Duduk sama rendah, berdiri sama tinggi.", makna: "Setara dalam martabat; saling menghargai tanpa merendahkan.", konteks: ["mandata", "musyawarah", "umum", "sopan"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p20", teks: "Jan manyakiti urang jo lidah.", arti: "Jangan menyakiti orang dengan lidah.", makna: "Jangan melukai orang lain lewat ucapan yang tajam atau kasar.", konteks: ["sopan", "mandata", "manurun", "umum", "nasihat"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p21", teks: "Anak nalayan mambaok cangkua, mananam ubi ditanah darek. Baban sakoyan dapek dipikua, budi saketek taraso barek.", arti: "Beban yang berat dapat dipikul, tetapi budi sedikit terasa berat.", makna: "Beban yang berat dapat dipikul, tetapi budi sedikit terasa berat.", konteks: ["budi", "nasihat", "mandaki", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p22", teks: "Anak ikan dimakan ikan, gadang ditabek anak tenggiri. Ameh bukan perakpun bukan, budi saketek rang haragoi.", arti: "Hubungan yang erat sesama manusia bukan karena emas dan perak, tetapi lebih diikat budi yang baik.", makna: "Hubungan yang erat sesama manusia bukan karena emas dan perak, tetapi lebih diikat budi yang baik.", konteks: ["budi", "nasihat", "keluarga", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p23", teks: "Anjalai tumbuah dimunggu, sugi sugi dirumpun padi. Supayo pandai rajin baguru, supayo tinggi naikan budi.", arti: "Pengetahuan hanya didapat dengan berguru, kemulian hanya didapat dengan budi yang tinggi.", makna: "Pengetahuan hanya didapat dengan berguru, kemulian hanya didapat dengan budi yang tinggi.", konteks: ["budi", "belajar", "nasihat", "manurun"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p24", teks: "Alu tataruang patah tigo, samuik tapijak indak mati.", arti: "Alu tersandung lalu patah tiga; semut terinjak tetapi tidak mati.", makna: "Bersikap lembut dan adil terhadap yang lemah, tetapi tetap tegas saat menghadapi persoalan besar atau menegakkan kebenaran.", konteks: ["sikap", "nasihat", "umum"], rujukan: "Kedudukan dan Peran Bundo Kanduang dalam Sistem Kekerabatan Matrilineal di Minangkabau, hlm. 75", variasi: ["alu tataruang patah tigo"] },
  { id: "p25", teks: "Tarandam randam indak basah, tarapuang apuang indak hanyuik.", arti: "Suatu persoalan yang tidak didudukan dan pelaksanaannya dilalaikan.", makna: "Suatu persoalan yang tidak didudukan dan pelaksanaannya dilalaikan.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p26", teks: "Anyuik labu dek manyauak, hilang kabau dek kubalo.", arti: "Karena mengutamakan urusan yang kurang penting hingga yang lebih penting tertinggal karenanya.", makna: "Karena mengutamakan urusan yang kurang penting hingga yang lebih penting tertinggal karenanya.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p27", teks: "Anguak anggak geleng amuah, unjuak nan tidak babarikan.", arti: "Sifat seseorang yang tidak suka berterus terang dan tidak suka ketegasan dalam sesuatu.", makna: "Sifat seseorang yang tidak suka berterus terang dan tidak suka ketegasan dalam sesuatu.", konteks: ["sikap", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p28", teks: "Alua samo dituruik, limbago samo dituang.", arti: "Seorang yang mentaati perbuatan bersama dan dipatuhi bersama.", makna: "Seorang yang mentaati perbuatan bersama dan dipatuhi bersama.", konteks: ["adat", "musyawarah", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p29", teks: "Alat baaluah jo bapatuik makanan banang siku-siku, kato nan bana tak baturuik ingiran bathin nan baliku.", arti: "Seseorang yang tidak mau dibawa kejalan yang benar menandakan mentalnya telah rusak.", makna: "Seseorang yang tidak mau dibawa kejalan yang benar menandakan mentalnya telah rusak.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p30", teks: "Alah bauriah bak sipasin, kok bakiek alah bajajak, habih tahun baganti musim sandi Adat jangan dianjak.", arti: "Walaupun tahun silih berganti musim selalu beredar, tetapi pegangan hidup jangan dilepas.", makna: "Walaupun tahun silih berganti musim selalu beredar, tetapi pegangan hidup jangan dilepas.", konteks: ["nasihat", "adat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p31", teks: "Adat biaso kito pakai, limbago nan samo dituang, nan elok samo dipakai nan buruak samo dibuang.", arti: "Yang baik sama dipakai, yang buruk sama ditinggalkan.", makna: "Yang baik sama dipakai, yang buruk sama ditinggalkan.", konteks: ["nasihat", "adat", "musyawarah", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p32", teks: "Anak-anak kato manggaduah, sabab manuruik sakandak hati, kabuik tarang hujanlah taduah, nan hilang patuik dicari.", arti: "Sekarang suasana telah baik, keadaan telah pulih, sudah waktunya menyempurnakan kehidupan.", makna: "Sekarang suasana telah baik, keadaan telah pulih, sudah waktunya menyempurnakan kehidupan.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p33", teks: "Anggang nan datang dari lauik, tabang sarato jo mangkuto, dek baik budi nan manyam buik, pumpun kuku patah pauahnyo.", arti: "Seseorang yang disambut dengan budi yang baik dan tingkah laku yang sopan, musuh sekalipun tidak akan menjadi ganas.", makna: "Seseorang yang disambut dengan budi yang baik dan tingkah laku yang sopan, musuh sekalipun tidak akan menjadi ganas.", konteks: ["nasihat", "budi", "sopan", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p34", teks: "Anjalai pamaga koto, tumbuah sarumpun jo ligundi, kalau pandai bakato kato, umpamo santan jo tangguli.", arti: "Seseorang yang pandai menyampaikan sesuatu dengan perkataan yang baik, akan enak didengar dan menarik orang yang dihadapi.", makna: "Seseorang yang pandai menyampaikan sesuatu dengan perkataan yang baik, akan enak didengar dan menarik orang yang dihadapi.", konteks: ["sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p35", teks: "Atah taserak dinan kalam, intan tasisiah dalam lunau, inyo tabang uleklah tingga, nak umpamo langgau hijau.", arti: "Seseorang yang menceraikan istrinya yang sedang hamil, adalah perbuatan tidak baik.", makna: "Seseorang yang menceraikan istrinya yang sedang hamil, adalah perbuatan tidak baik.", konteks: ["nasihat", "keluarga", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p36", teks: "Aia diminum raso duri, nasi dimakan raso sakam.", arti: "Seseorang yang sedang menanggung penderitaan bathin.", makna: "Seseorang yang sedang menanggung penderitaan bathin.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p37", teks: "Adaik rang mudo manangguang rindu, adaik tuo manahan ragam.", arti: "Sudah lumrah seorang pemuda mempunyai suatu idaman, dan lumrah seorang yang telah tua menahan banyak karena umurnya.", makna: "Sudah lumrah seorang pemuda mempunyai suatu idaman, dan lumrah seorang yang telah tua menahan banyak karena umurnya.", konteks: ["nasihat", "adat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p38", teks: "Alah limau dek mindalu, hilang pusako dek pancarian.", arti: "Kebudayaan asli suatu bangsa dikalahkan oleh kebudayaan lain.", makna: "Kebudayaan asli suatu bangsa dikalahkan oleh kebudayaan lain.", konteks: ["nasihat", "adat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p39", teks: "Adat dipakai baru, jikok kain dipakai usang.", arti: "Adat Minang Kabau kalau selalu diamalkan dia merupakan ajaran yang bisa berguna sepanjang zaman.", makna: "Adat Minang Kabau kalau selalu diamalkan dia merupakan ajaran yang bisa berguna sepanjang zaman.", konteks: ["nasihat", "adat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p40", teks: "Basuluah mato hari, bagalanggang mato rang banyak.", arti: "Suatu persoalan yang sudah diketahui oleh umum didalam suatu masyarakat.", makna: "Suatu persoalan yang sudah diketahui oleh umum didalam suatu masyarakat.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p41", teks: "Baribu nan tidak lipuah, jajak nan indak hilang.", arti: "Satu ajaran yang tetap berkesan, yang diterima turun temurun.", makna: "Satu ajaran yang tetap berkesan, yang diterima turun temurun.", konteks: ["nasihat", "adat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p42", teks: "Bariak tando tak dalam, bakucak tando tak panuah.", arti: "Seseorang yang mengaku dirinya pandai, tetapi yang kejadiannya sebaliknya.", makna: "Seseorang yang mengaku dirinya pandai, tetapi yang kejadiannya sebaliknya.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p43", teks: "Bajalan paliharolah kaki, bakato paliharolah lidah.", arti: "Hati-hatilah dalam berjalan begitu juga dalam melihat, sehingga tidak menyakiti orang lain.", makna: "Hati-hatilah dalam berjalan begitu juga dalam melihat, sehingga tidak menyakiti orang lain.", konteks: ["sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p44", teks: "Barek samo dipikua, ringan samo dijinjiang.", arti: "Setiap pekerjaan yang dikerjakan secara bersama.", makna: "Setiap pekerjaan yang dikerjakan secara bersama.", konteks: ["musyawarah", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p45", teks: "Baguru kapadang data, dapek ruso baling kaki, baguru kapalang aja, nan bak bungo kambang tak jadi.", arti: "Suatu pengetahuan yang tanggung dipelajari tidak lengkap dan cukup, kurang bisa dimanfaatkan.", makna: "Suatu pengetahuan yang tanggung dipelajari tidak lengkap dan cukup, kurang bisa dimanfaatkan.", konteks: ["belajar", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p46", teks: "Bakato bak balalai gajah, babicaro bak katiak ula.", arti: "Suatu pembicaraan yang tidak jelas ujung pangkalnya.", makna: "Suatu pembicaraan yang tidak jelas ujung pangkalnya.", konteks: ["sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p47", teks: "Bapikia kapalang aka, ba ulemu kapalang paham.", arti: "Seseorang yang mengerjakan sesuatu tanpa berpengetahuan tentang apa yang dikerjakannya.", makna: "Seseorang yang mengerjakan sesuatu tanpa berpengetahuan tentang apa yang dikerjakannya.", konteks: ["belajar", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p48", teks: "Bak kayu lungga panggabek, bak batang dikabek ciek.", arti: "Suatu masyarakat yang berpecah belah, dan sulit untuk disusun dan diperbaiki.", makna: "Suatu masyarakat yang berpecah belah, dan sulit untuk disusun dan diperbaiki.", konteks: ["musyawarah", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p49", teks: "Batolan mangko bajalan, mufakat mangko bakato.", arti: "Dalam masyarakat jangan mengasingkan diri, dan bertindak tanpa mufakat.", makna: "Dalam masyarakat jangan mengasingkan diri, dan bertindak tanpa mufakat.", konteks: ["musyawarah", "adat", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p50", teks: "Bak kancah laweh arang, bapaham tabuang saruweh.", arti: "Seseorang yang besar bicaranya, dan tidak bisa merahasiakan yang patut dirahasiakan.", makna: "Seseorang yang besar bicaranya, dan tidak bisa merahasiakan yang patut dirahasiakan.", konteks: ["sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p51", teks: "Bak balam talampau jinak, gilo ma-angguak-anguak tabuang aia, gilo mancotok kili-kili.", arti: "Seseorang yang sifatnya terlalu cepat mempercayai orang lain, tanpa mengetahui sifat orang lain tersebut.", makna: "Seseorang yang sifatnya terlalu cepat mempercayai orang lain, tanpa mengetahui sifat orang lain tersebut.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p52", teks: "Bakarih sikati muno, patah lai basimpai alun ratak sabuah jadi tuah, jikok dibukakpusako lamo, dibangkik tareh nan tarandam lah banyak ragi nan barubah.", arti: "Karena banyaknya yang mempengaruhi kebudayaan kita yang datang dari luar, kemurnian kebudayaan Adat istiadat mulai kabur dari masyarakat.", makna: "Karena banyaknya yang mempengaruhi kebudayaan kita yang datang dari luar, kemurnian kebudayaan Adat istiadat mulai kabur dari masyarakat.", konteks: ["nasihat", "adat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p53", teks: "Batang aua paantak tungku, pangkanyo sarang sisan, ligundi disawah ladang sariak indak babungolai. Mauleh jokok mambuku, mambuhua kalau manggasan, kalau budi kelihatan dek urang, hiduik nan indak baguno lai.", arti: "Seseorang dalam masyarakat yang telah kehilangan kepercayaan, karena tindakannya yang kurang teliti dalam suatu hal. Sehingga kehilangan kepercayaan terhadap dirinya.", makna: "Seseorang dalam masyarakat yang telah kehilangan kepercayaan, karena tindakannya yang kurang teliti dalam suatu hal. Sehingga kehilangan kepercayaan terhadap dirinya.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p54", teks: "Basasok bajarami, bapandam pakuburan, soko pusako kalau tadalami, mambayang cahayo diinggiran.", arti: "Kalau ajaran adat dapat didalami dan difahami, serta diamalkan oleh masyarakat, maka masyarakat itu akan menjadi tinggi mutunya.", makna: "Kalau ajaran adat dapat didalami dan difahami, serta diamalkan oleh masyarakat, maka masyarakat itu akan menjadi tinggi mutunya.", konteks: ["nasihat", "adat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p55", teks: "Basasok bajarami, bapandam pakuburan.", arti: "Adalah syarat mutlak bagi satu nagari di Minang Kabau", makna: "Adalah syarat mutlak bagi satu nagari di Minang Kabau", konteks: ["nasihat", "adat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p56", teks: "Bapuntuang suluah sia, baka upeh racun sayak batabuang, paluak pangku Adat nan kaka, kalanggik tuah malambuang.", arti: "Kalau ajaran Adat Minang Kabau benar-benar dapat diamalkan oleh anggota masyarakat, maka masyarakat itu akan menjadi masyarakat yang tinggi peradabannya dan kuat persatuannya.", makna: "Kalau ajaran Adat Minang Kabau benar-benar dapat diamalkan oleh anggota masyarakat, maka masyarakat itu akan menjadi masyarakat yang tinggi peradabannya dan kuat persatuannya.", konteks: ["nasihat", "adat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p57", teks: "Bajalan batolan, bakato baiyo, baiak runding jo mufakat. Turuik panggaja urang tuo, supayo badan nak salamaik.", arti: "Hormati dan turuti nasehat Ibu Bapak dan orang yang lebih tua umurnya dari kamu, Insya ALLAH hidupmu akan selamat.", makna: "Hormati dan turuti nasehat Ibu Bapak dan orang yang lebih tua umurnya dari kamu, Insya ALLAH hidupmu akan selamat.", konteks: ["mandaki", "sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p58", teks: "Barakyat dulu mangko barajo, jikok panghulu bakamanakan. Kalau duduak jo nan tuo pandai nan usah dipanggakkan.", arti: "Sewaktu duduk bersama orang tua, baiak orang tua umurnya dari kita, janganlah membanggakan kepandaian kita sendiri.", makna: "Sewaktu duduk bersama orang tua, baiak orang tua umurnya dari kita, janganlah membanggakan kepandaian kita sendiri.", konteks: ["mandaki", "sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p59", teks: "Bakato bapikiri dulu, ingek-ingek sabalun kanai, samantang kito urang nan tahu, ulemu padi nan kadipakai.", arti: "Seseorang yang pandai dalam hidup bergaul, dia selalu umpama padi berisi, makin berisi makin tunduk, bukan membanggakan kepandaian.", makna: "Seseorang yang pandai dalam hidup bergaul, dia selalu umpama padi berisi, makin berisi makin tunduk, bukan membanggakan kepandaian.", konteks: ["sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p60", teks: "Banyak diliek jauah bajalan, lamo hiduik banyak diraso. Kalau kito dalam parsidangan marah jo duko usah dipakai.", arti: "Didalam duduk rapat dalam suatu persidangan, tidak boleh berhati murung, dan tidak boleh bersifat marah.", makna: "Didalam duduk rapat dalam suatu persidangan, tidak boleh berhati murung, dan tidak boleh bersifat marah.", konteks: ["musyawarah", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p61", teks: "Biopari kato ibarat, bijaksano taratik sopan, pacik pitaruah buhua arek, itu nan ijan dilupokan.", arti: "Nasehat yang baik jangan dilupakan, pegang erat-erat untuk diamalkan.", makna: "Nasehat yang baik jangan dilupakan, pegang erat-erat untuk diamalkan.", konteks: ["nasihat", "sopan", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p62", teks: "Barieh balabiah limo puluah, nan warieh bajawek juo, kaganti camin gujalo tubuah, paukua baying-bayang maso.", arti: "Ajaran Adat kalau didalami dia akan dapat menjadi ukuran kemajuan zaman dibidang moral manusia.", makna: "Ajaran Adat kalau didalami dia akan dapat menjadi ukuran kemajuan zaman dibidang moral manusia.", konteks: ["nasihat", "adat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p63", teks: "Baitu barieh balabiahnyo, dari luhak maso dahulu, kok tidak disigi dipanyato, lipuah lah jajak nan dahulu.", arti: "Tentang Adat Minangkabau sebagai kebudayaan daerah kalau tidak dibina dan dikembangkan, maka hilanglah kebudayaan yang asli di Minang Kabau, karena di pengaruhi kebudayaan asing.", makna: "Tentang Adat Minangkabau sebagai kebudayaan daerah kalau tidak dibina dan dikembangkan, maka hilanglah kebudayaan yang asli di Minang Kabau, karena di pengaruhi kebudayaan asing.", konteks: ["nasihat", "adat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p64", teks: "Buruak muko camin dibalah.", arti: "Seseorang yang membuat kesalahan karena kebodohannya, tetapi yang disalahkannya orang lain atau peraturan.", makna: "Seseorang yang membuat kesalahan karena kebodohannya, tetapi yang disalahkannya orang lain atau peraturan.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p65", teks: "Banggiah dimancik, rangkiang disaliangkan.", arti: "Marah kepada satu orang tetapi semua orang yang dimusuhi.", makna: "Marah kepada satu orang tetapi semua orang yang dimusuhi.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p66", teks: "Barajo Buo Sumpu Kuduih tigo jo rajo Pagaruyuang, Ibu jo bapak pangkanyo manjadi anak rang bautang.", arti: "Kesalahan seorang anak, akan banyak tergantung kepada didikan kedua ibu bapaknya.", makna: "Kesalahan seorang anak, akan banyak tergantung kepada didikan kedua ibu bapaknya.", konteks: ["nasihat", "keluarga", "manurun", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p67", teks: "Bak cando caciang kapanehan, umpamo lipeh tapanggang.", arti: "Seseorang yang tidak mempunyai sifat ketenangan, tetapi selalu keluh kesah dan terburu buru.", makna: "Seseorang yang tidak mempunyai sifat ketenangan, tetapi selalu keluh kesah dan terburu buru.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p68", teks: "Bak lonjak labu dibanam, umpamo kacang diabuih ciek.", arti: "Seseorang yang mempunyai sifat angkuh dan sombong, sedang dia sendiri tidak tahu ukurannya dirinya.", makna: "Seseorang yang mempunyai sifat angkuh dan sombong, sedang dia sendiri tidak tahu ukurannya dirinya.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p69", teks: "Bak ayam manampak alang, umpamo kuciang dibaokkan lidieh.", arti: "Seseorang yang sangat dalam ketakutan, sehingga kehidupannya kucar kacir.", makna: "Seseorang yang sangat dalam ketakutan, sehingga kehidupannya kucar kacir.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p70", teks: "Bak caro tontoang diladang, umpamo pahek ditokok juo barunyo makan, urang-urang ditanggah sawah digoyang dulu baru manggariek.", arti: "Seseorang yang tidak tahu kepada tugas dan kewajibannya sehingga selalu menunggu perintah dari atasan, tidak mempunyai inisiatif dalam kehidupan.", makna: "Seseorang yang tidak tahu kepada tugas dan kewajibannya sehingga selalu menunggu perintah dari atasan, tidak mempunyai inisiatif dalam kehidupan.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p71", teks: "Bak sibisu barasian, takana lai takatokan indak.", arti: "Seseorang yang tidak sanggup menyebut dan mengemukakan kebenaran, karena mempunyai keragu-raguan dalam pengetahuan yang dimiliki.", makna: "Seseorang yang tidak sanggup menyebut dan mengemukakan kebenaran, karena mempunyai keragu-raguan dalam pengetahuan yang dimiliki.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p72", teks: "Bak baruak dipataruahkan, bak cando kakuang dipapikekkan.", arti: "Seseorang hidup berputus asa, selalu menunggu uluran tangan orang lain, tidak mau berusaha dan banyak duduk bermenung.", makna: "Seseorang hidup berputus asa, selalu menunggu uluran tangan orang lain, tidak mau berusaha dan banyak duduk bermenung.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p73", teks: "Bak manjamua ateh jarami, jariah abieh jaso tak ado.", arti: "Pekerjaan yang dikerjakan tanpa perhitungan, sehingga menjadi rugi dan sia sia.", makna: "Pekerjaan yang dikerjakan tanpa perhitungan, sehingga menjadi rugi dan sia sia.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p74", teks: "Bak balaki tukang ameh, mananti laki pai maling.", arti: "Menunggu suatu yang sulit untuk dicapai, karena kurang tepatnya perhitungan dan harapan yang tak kunjung tercapai.", makna: "Menunggu suatu yang sulit untuk dicapai, karena kurang tepatnya perhitungan dan harapan yang tak kunjung tercapai.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p75", teks: "Baulemu kapalang aja, bakapandaian sabatang rokok.", arti: "Seseorang yang tidak lengkap pengetahuan dalam mengerjakan sesuatu, atau kurang pengetahuannya.", makna: "Seseorang yang tidak lengkap pengetahuan dalam mengerjakan sesuatu, atau kurang pengetahuannya.", konteks: ["belajar", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p76", teks: "Bunyi kecek marandang kacang, bunyi muluik mambaka buluah.", arti: "Seseorang yang besar bicara tetapi tidak ada memberi hasil.", makna: "Seseorang yang besar bicara tetapi tidak ada memberi hasil.", konteks: ["nasihat", "sopan", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p77", teks: "Baguno lidah tak batulang, kato gadang timbangan kurang.", arti: "Pembicaraan yang dikeluarkan secra angkuh dan sombong, tidak memikirkan orang lain akan tersinggung.", makna: "Pembicaraan yang dikeluarkan secra angkuh dan sombong, tidak memikirkan orang lain akan tersinggung.", konteks: ["sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p78", teks: "Bak bunyi aguang tatunkuik, samangaik layua kalinduangan.", arti: "Seseorang yang tidak bisa bicara karena banyak takut dan ragu dalam pendirian.", makna: "Seseorang yang tidak bisa bicara karena banyak takut dan ragu dalam pendirian.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p79", teks: "Bak itiak tanggah galanggang, cando kabau takajuik diaguang.", arti: "Seseorang yang sangat tercegang dan takjub dengan sesuatu, sehingga tidak sadarkan diri sebagai seorang manusia.", makna: "Seseorang yang sangat tercegang dan takjub dengan sesuatu, sehingga tidak sadarkan diri sebagai seorang manusia.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p80", teks: "Bungkuak saruweh tak takadang, sangik hiduang tagang kaluan.", arti: "Seseorang yang tidak mau menerima nasehat dan pendapat orang lain, walaupun dia dipihak yang tidak benar sekalipun.", makna: "Seseorang yang tidak mau menerima nasehat dan pendapat orang lain, walaupun dia dipihak yang tidak benar sekalipun.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p81", teks: "Bumi sampik alam tak sunyi, dio manjadi upeh racun.", arti: "Biasanya orang yang disebut dalam no.61 diatas menyusah dan menjadi batu penarung.", makna: "Biasanya orang yang disebut dalam no.61 diatas menyusah dan menjadi batu penarung.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p82", teks: "Bak umpamo gatah caia, bak cando pimpiang dilereng, iko elok etan katuju.", arti: "Sifat seorang laki-laki atau perempuan yang tidak mempunyai pendirian dan ketetapan hati dalam segala hal.", makna: "Sifat seorang laki-laki atau perempuan yang tidak mempunyai pendirian dan ketetapan hati dalam segala hal.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p83", teks: "Basikelah anggan kanai, basisuruak jikok kanai, tasindoroang nyato kanai.", arti: "Sifat yang harus dihindarkan, seorang yang tidak mau bertanggung jawab atas segala perbuatannya.", makna: "Sifat yang harus dihindarkan, seorang yang tidak mau bertanggung jawab atas segala perbuatannya.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p84", teks: "Budi nan tidak katinjauan, paham nan tidak kamaliangan.", arti: "Seseorang yang tidak mau kelihatan budi, dan selalu hati-hati dalam berbuat bertindak dalam pergaulan.", makna: "Seseorang yang tidak mau kelihatan budi, dan selalu hati-hati dalam berbuat bertindak dalam pergaulan.", konteks: ["budi", "sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p85", teks: "Bak basanggai diabu dingin, bak batanak ditungku duo.", arti: "Suatu pekerjaan yang sia-sia dan kurang mempunyai perhitungan.", makna: "Suatu pekerjaan yang sia-sia dan kurang mempunyai perhitungan.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p86", teks: "Bak taratik rang sembahyang, masuak sarato tahu, kalua sarato takuik.", arti: "Seseorang yang mengerjakan sesuatu dengan penuh ketelitian dan menguasai segala persoalannya.", makna: "Seseorang yang mengerjakan sesuatu dengan penuh ketelitian dan menguasai segala persoalannya.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p87", teks: "Bak galagak gulai kincuang, bak honjak galanggang tingga.", arti: "Seseorang yang berlagak pandai dalam sesuatu, tetapi yang sebenarnya kosong belaka.", makna: "Seseorang yang berlagak pandai dalam sesuatu, tetapi yang sebenarnya kosong belaka.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p88", teks: "Bak ayam lapeh malam, bak kambiang diparancahkan.", arti: "Seorang yang kehilangan pedoman hidup serta pegangan, berputus asa dalam sesuatu.", makna: "Seorang yang kehilangan pedoman hidup serta pegangan, berputus asa dalam sesuatu.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p89", teks: "Bak balam talampau jinak, gilo maangguak tabuang aia, gilo mancotok kili kili.", arti: "Seseorang yang mudah dipuji sehingga kalau telah dipuji bisa terbuka segala rahasia.", makna: "Seseorang yang mudah dipuji sehingga kalau telah dipuji bisa terbuka segala rahasia.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p90", teks: "Bagai kabau jalang kareh hiduang, parunnyuik pambulang tali, tak tantu dima kandangnyo.", arti: "Seseorang yang keras kepala tak mau menerima nasehat orang lain, sedangkan dia sendiri tak memahami tentang sesuatu.", makna: "Seseorang yang keras kepala tak mau menerima nasehat orang lain, sedangkan dia sendiri tak memahami tentang sesuatu.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p91", teks: "Bak umpamo badak jantan, kuliek surieh jangek lah luko, namun lenggok baitu juo.", arti: "Seorang yang tidak tahu diri, sudah tua disangka muda, ingin kembali cara yang muda.", makna: "Seorang yang tidak tahu diri, sudah tua disangka muda, ingin kembali cara yang muda.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p92", teks: "Bak ma eto kain saruang, bak etong kasiak dipantai.", arti: "Suatu persoalan yang tidak berujung berpangkal dan tidak ada keputusannya dalam masyarakat.", makna: "Suatu persoalan yang tidak berujung berpangkal dan tidak ada keputusannya dalam masyarakat.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p93", teks: "Barundiang siang caliak-caliak, mangecek malam agak-agak.", arti: "Berbicaralah dengan penuh hati-hati dan jangan menyinggung orang lain.", makna: "Berbicaralah dengan penuh hati-hati dan jangan menyinggung orang lain.", konteks: ["sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p94", teks: "Bak manungkuih tulang didaun taleh, bak manyuruakan durian masak.", arti: "Suatu perbuatan jahat walaupun bagaimana dia pandai menyembunyikannya, lambat laun akan diketahui orang lain juga.", makna: "Suatu perbuatan jahat walaupun bagaimana dia pandai menyembunyikannya, lambat laun akan diketahui orang lain juga.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p95", teks: "Bilalang indak manjadi alang, picak-picak indak jadi kuro-kuro. Walau disapuah ameh lancuan, Kilek loyang kan tampak juo.", arti: "Setiap penipuan yang dilakukan dan ditutup dengan kebaikan, dia akan kelihatan juga kemudian.", makna: "Setiap penipuan yang dilakukan dan ditutup dengan kebaikan, dia akan kelihatan juga kemudian.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p96", teks: "Bak mandapek durian runtuah, bak mandapek kijang patah.", arti: "Seseorang yang mendapat keuntungan dengan tiba-tiba, yang tidak dikira pada mulanya.", makna: "Seseorang yang mendapat keuntungan dengan tiba-tiba, yang tidak dikira pada mulanya.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p97", teks: "Bagai sipontong dapek cicin, bak mancik jatuah kabareh.", arti: "Nikmat yang diperdapat sedang orang yang bersangkutan lupa dari mana asal mulanya,dan menjadikan dia lupa diri.", makna: "Nikmat yang diperdapat sedang orang yang bersangkutan lupa dari mana asal mulanya,dan menjadikan dia lupa diri.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p98", teks: "Bak kabau dicucuak hiduang umpamo langgau di ikua gajah.", arti: "Seseorang yang selalu menurut kemauaan orang lain, tanpa mengeluarkan pendapat hatinya.", makna: "Seseorang yang selalu menurut kemauaan orang lain, tanpa mengeluarkan pendapat hatinya.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p99", teks: "Bak mamaga karambia condong, bak ayam baranak itiak.", arti: "Pengetahuan seseorang yang tidak dapat dimamfaatkan dan berfaedah bagi dirinya, tetapi menguntungkan kepada orang lain.", makna: "Pengetahuan seseorang yang tidak dapat dimamfaatkan dan berfaedah bagi dirinya, tetapi menguntungkan kepada orang lain.", konteks: ["belajar", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p100", teks: "Bak mangantang anak ayam, umpamo basukek baluik hiduik.", arti: "Suatu masyarakat karena kurang keahlian sulit untuk disusun dan dikoordinir.", makna: "Suatu masyarakat karena kurang keahlian sulit untuk disusun dan dikoordinir.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p101", teks: "Bak mahambek aia hilia, bak manahan gunuang runtuah.", arti: "Mengerjakan suatu pekerjaan berat yang harus dikerjakan bersama, dikerjakan sendirian, dan tidak mempunyai keahlian pula tentang itu.", makna: "Mengerjakan suatu pekerjaan berat yang harus dikerjakan bersama, dikerjakan sendirian, dan tidak mempunyai keahlian pula tentang itu.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p102", teks: "Bak mancari jajak dalam aia, bak mancari pinjaik dalam lunau.", arti: "Mencari sesuatu yang mustahil didapat, walaupun sesuatu itu ada.", makna: "Mencari sesuatu yang mustahil didapat, walaupun sesuatu itu ada.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p103", teks: "Bak manatiang minyak panuah, bak mahelo rambuik dalam tapuang.", arti: "Suatu pekerjaan yang dikerjakan dengan hati-hati dan teliti, karena memikirkan akibatnya.", makna: "Suatu pekerjaan yang dikerjakan dengan hati-hati dan teliti, karena memikirkan akibatnya.", konteks: ["sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p104", teks: "Bak aia didaun kaladi, bak talua diujuang tanduak.", arti: "Sesuatu yang sulit menjaganya dalam pergaulan, kalau hilang atau jatuh hilang semua harapan, seperti kehilang budi dari seseorang.", makna: "Sesuatu yang sulit menjaganya dalam pergaulan, kalau hilang atau jatuh hilang semua harapan, seperti kehilang budi dari seseorang.", konteks: ["budi", "sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p105", teks: "Bak manggadangkan anak ula, umpamo mamaliharo anak harimau.", arti: "Seseorang yang didik dari kecil dengan ilmu pengetahuan, tetapi kelak setelah dia besar dibalas dengan perbuatan yang jahat.", makna: "Seseorang yang didik dari kecil dengan ilmu pengetahuan, tetapi kelak setelah dia besar dibalas dengan perbuatan yang jahat.", konteks: ["belajar", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p106", teks: "Bak aia jatuah ka kasiak, bak batu jatuah ka lubuak.", arti: "Sesuatu persoalan yang diajukan, tetapi dilupakan buat selamnya, yang seharusnya perlu lu ditekel dengan segera.", makna: "Sesuatu persoalan yang diajukan, tetapi dilupakan buat selamnya, yang seharusnya perlu lu ditekel dengan segera.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p107", teks: "Bak bagantuang di aka lapuak, bak bapijak didahan mati.", arti: "Seseorang yang mengantungkan nasib pada orang yang sangat lemah ekonomi dan pemikirannya.", makna: "Seseorang yang mengantungkan nasib pada orang yang sangat lemah ekonomi dan pemikirannya.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p108", teks: "Bak ayam indak ba induak, umpamo siriah indak ba junjuang.", arti: "Suatu masyarakat atau anak-anak yang tidak ada yang akan memimpin atau memeliharanya.", makna: "Suatu masyarakat atau anak-anak yang tidak ada yang akan memimpin atau memeliharanya.", konteks: ["nasihat", "keluarga", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p109", teks: "Bak malapehkan anjiang tasapik, bak mangadangkan anak harimau.", arti: "Seseorang yang ditolong dengan perbuatan baik diwaktu dia dalam kesempitan tetapi setelah dia terlepas dari kesulitan, dia balas dengan kejahatan.", makna: "Seseorang yang ditolong dengan perbuatan baik diwaktu dia dalam kesempitan tetapi setelah dia terlepas dari kesulitan, dia balas dengan kejahatan.", konteks: ["budi", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p110", teks: "Bak api didalam sakam, aia tanang mahannyuikkan.", arti: "Seseorang yang mempunyai dendam diluar tidak kelihatan, tetapi setelah terjadi kejahatan saja baru diketahui.", makna: "Seseorang yang mempunyai dendam diluar tidak kelihatan, tetapi setelah terjadi kejahatan saja baru diketahui.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p111", teks: "Bak tapijak dibaro angek, bak cando lipeh tapanggang.", arti: "Seseorang yang sifatnya tergesa-gesa, berbuat tanpa memikirkan akibat.", makna: "Seseorang yang sifatnya tergesa-gesa, berbuat tanpa memikirkan akibat.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p112", teks: "Bak maungkik batu dibancah, bak manjujuang kabau sikua.", arti: "Suatu pekerjaan yang sukar dikerjakan, dan kalau dikerjakan menjadi sia-sia, bahkan menimbulkan kesulitan.", makna: "Suatu pekerjaan yang sukar dikerjakan, dan kalau dikerjakan menjadi sia-sia, bahkan menimbulkan kesulitan.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p113", teks: "Baban barek singguluang batu, kayu tapikua dipangkanyo.", arti: "Suatu pekerjaan yang dikerjakan tetapi tidak ada keuntungan materil yang diharapkan (sosial)", makna: "Suatu pekerjaan yang dikerjakan tetapi tidak ada keuntungan materil yang diharapkan (sosial)", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p114", teks: "Bak kudo palajang bukik, umpamo gajah paangkuik lado.", arti: "Suatu pekerjaan bersama-samalah seorang dari orang yang berjasa dalam pekerjaan itu tidak diberi penghargaan sewajarnya.", makna: "Suatu pekerjaan bersama-samalah seorang dari orang yang berjasa dalam pekerjaan itu tidak diberi penghargaan sewajarnya.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p115", teks: "Bak banang dilando ayam, bak bumi diguncang gampo.", arti: "Suatu kerusuhan dan kekacauan yang timbul dalam suatu masyarakat yang sulit untuk diatasi.", makna: "Suatu kerusuhan dan kekacauan yang timbul dalam suatu masyarakat yang sulit untuk diatasi.", konteks: ["nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p116", teks: "Bak baluik di gutiak ikua, bak kambiang tamakan ulek.", arti: "Seseorang yang mempunyai sifat dan tingkah laku yang kurang sopan dan tidak memperdulikan orang lain yang tersinggung karena perbuatannya.", makna: "Seseorang yang mempunyai sifat dan tingkah laku yang kurang sopan dan tidak memperdulikan orang lain yang tersinggung karena perbuatannya.", konteks: ["sopan", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p117", teks: "Babana ka ampu kaki, ba utak ka pangka langan.", arti: "Seseorang yang mudah tersinggung dan mudah berkelahi karena hal kecil.", makna: "Seseorang yang mudah tersinggung dan mudah berkelahi karena hal kecil.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p118", teks: "Baumpamo batuang tak bamiyang, bak bungo tak baduri.", arti: "Seseorang yang tidak mempunyai sifat malu dalam hidup, baik laki -laki dan perempuan.", makna: "Seseorang yang tidak mempunyai sifat malu dalam hidup, baik laki -laki dan perempuan.", konteks: ["nasihat", "sikap", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" },
  { id: "p119", teks: "Basilek dipangka padang, bagaluik diujuang karieh, kato salalu baumpamo, rundiang salalu bamisalan.", arti: "Pepatah, petitih, mamang, bidal, pantun dan gurindam Adat Minang Kabau, selalu mempunyai arti yang tersurat dan tersirat (berkias).", makna: "Pepatah, petitih, mamang, bidal, pantun dan gurindam Adat Minang Kabau, selalu mempunyai arti yang tersurat dan tersirat (berkias).", konteks: ["adat", "nasihat", "umum"], rujukan: "Alm. Idrus Hakimy Dt Rajo Panghulu" }
];

// Penjelasan ramah pemula dan tautan ke sumber yang memuat atau membahas ungkapan.
// Untuk ungkapan tanpa sumber halaman yang dapat diperiksa, rujukannya tetap pada katalog buku kumpulan.
export const PETATAH_PEMULA: Record<string, { rujukan: string; url: string; rujukan_tambahan?: { rujukan: string; url: string }[]; penjelasan: string; makna_kiasan?: string[]; nuansa_positif?: string; nuansa_perlu_diperhatikan?: string; contoh_penggunaan?: string[] }> = {
  p1: { rujukan: "Pola Pengasuhan Anak Tradisional Daerah Sumatera Barat, hlm. 28", url: "https://repositori.kemendikdasmen.go.id/28003/2/POLA%20PENGASUHAN%20ANAK%20TRADISIONAL%20DAERAH%20SUMATERA%20BARAT.pdf#page=40", penjelasan: "Jaga tindakan, pandangan, dan ucapan. Pikirkan dampak kata-kata sebelum mengucapkannya, serta sesuaikan sopan santun dengan orang yang diajak bicara." },
  p2: { rujukan: "Arti Simbolik Ragam Hias pada Peralatan Upacara Perkawinan, hlm. 24", url: "https://repositori.kemendikdasmen.go.id/27912/2/ARTI%20SIMBOLIK%20RAGAM%20HIAS%20PADA%20PERALATAN%20UPACARA%20PERKAWINAN.pdf#page=41", penjelasan: "Saat tinggal, berkunjung, atau merantau ke suatu tempat, pelajari dan hormati aturan serta kebiasaan setempat. Ini tidak berarti harus mengikuti hal yang membahayakan atau melanggar hukum." },
  p3: { rujukan: "Monografi Daerah Sumatera Barat, hlm. 101", url: "https://repositori.kemendikdasmen.go.id/32246/1/MONOGRAFI%20DAERAH%20SUMATERA%20BARAT.pdf#page=110", penjelasan: "Amati alam dan kejadian di sekitar, lalu ambil pelajaran dengan berpikir kritis. Pengalaman menjadi bahan belajar, bukan jawaban otomatis untuk semua masalah." },
  p4: { rujukan: "Ranah Minang nan Elok, hlm. 47", url: "https://repositori.kemendikdasmen.go.id/10601/1/ranah%20minang%20nan%20elok.pdf#page=61", penjelasan: "Orang tua mengasuh anaknya, sementara mamak (paman dari pihak ibu) ikut membimbing dan melindungi kemenakan. Peran mamak melengkapi, bukan menggantikan, peran ayah dan ibu." },
  p5: { rujukan: "Pegangan Penghulu di Minangkabau", url: "https://repositori.kemendikdasmen.go.id/27313/1/PEGANGAN%20PENGHULU%20DI%20MINANGKABAU.pdf#page=11", penjelasan: "Dalam urusan kaum, kemenakan meminta bimbingan mamak dan mamak menjalankan tanggung jawab adat bersama penghulu. Ini menggambarkan tata hubungan adat, bukan kewajiban mengikuti perintah yang salah atau berbahaya." },
  p6: { rujukan: "Seribu Pepatah-Petitih Minangkabau (katalog Perpustakaan Universitas Indonesia)", url: "https://lib.ui.ac.id/file?file=pdf%2Fmetadata-20172148.pdf#page=1", penjelasan: "Ucapan dapat menjadi janji, keputusan, atau sumber konflik. Pikirkan kebenaran dan akibatnya sebelum berbicara; ungkapan ini tidak berarti setiap ucapan otomatis benar." },
  p7: { rujukan: "Monografi Daerah Sumatera Barat, hlm. 101", url: "https://repositori.kemendikdasmen.go.id/32246/1/MONOGRAFI%20DAERAH%20SUMATERA%20BARAT.pdf#page=110", penjelasan: "Jangan hanya mengikuti emosi atau logika dingin. Periksa alasan dengan akal, lalu timbang dampaknya dengan empati dan kepatutan sebelum memutuskan." },
  p8: { rujukan: "Sistem Sapaan Bahasa Minangkabau, hlm. 12", url: "https://repositori.kemendikdasmen.go.id/3830/1/Sistem%20sapaan%20bahasa%20minangkabau.pdf#page=21", penjelasan: "Pilih sapaan, kata ganti, dan tingkat kehalusan menurut lawan bicara: hormat kepada yang dituakan, membimbing yang muda, akrab dengan sebaya, dan berkias kepada pihak yang perlu dijaga kehormatannya. Ragam dapat berbeda menurut daerah dan hubungan." },
  p9: { rujukan: "Seribu Pepatah-Petitih Minangkabau (katalog Perpustakaan Universitas Indonesia)", url: "https://lib.ui.ac.id/file?file=pdf%2Fmetadata-20172148.pdf#page=1", penjelasan: "Ajakan untuk kompak dan menyelaraskan tindakan. Sepakat bukan berarti semua orang harus diam; perbedaan pendapat tetap dibicarakan sebelum mengambil keputusan." },
  p10: { rujukan: "Prosiding Seminar Nasional Kebahasaan dan Kesastraan, Balai Bahasa Padang, hlm. 278", url: "https://repositori.kemendikdasmen.go.id/3452/1/Prosiding%20Seminar%20Nasional%20Kebahasaan%20dan%20Kesastraan%20Balai%20Bahasa%20Padang.pdf#page=278", penjelasan: "Maksudnya, seseorang begitu peka sehingga sudah memahami keinginan atau maksud sebelum dijelaskan. Gunakan untuk memuji kepekaan membaca situasi, bukan sebagai perintah agar orang lain selalu menebak pikiran kita." },
  p11: { rujukan: "Pemikiran Islam dan Politik di Minangkabau (Repositori Universitas Indonesia)", url: "https://lib.ui.ac.id/file?file=digital%2Fold26%2F20285866-S-Arie+Putra.pdf#page=61", penjelasan: "Seperti wadah yang membentuk aliran air, mufakat memberi bentuk pada keputusan bersama. Dengarkan pihak yang terdampak dan cari persetujuan; jangan gunakan pepatah ini untuk memaksa orang menerima keputusan." },
  p12: { rujukan: "Ragam Hias Minangkabau, hlm. 24", url: "https://repositori.kemendikdasmen.go.id/28035/2/RAGAM%20HIAS%20MINANGKABAU.pdf#page=33", penjelasan: "Saat memilih tindakan, pertimbangkan apakah tindakan itu patut bagi orang yang terkena dampaknya. Ini ajakan untuk berempati, bukan tuntutan agar semua orang selalu menyukai kita." },
  p13: { rujukan: "Sistem Pengendalian Sosial Tradisional Daerah Sumatera Barat", url: "https://repositori.kemendikdasmen.go.id/13460/1/SISTEM%20PENGENDALIAN%20SOSIAL%20TRADISIONAL%20DAERAH%20SUMATERA%20BARAT.pdf#page=50", penjelasan: "Dalam falsafah Minangkabau yang dijelaskan sumber ini, syarak berarti ajaran Islam dan adat adalah praktik hidup masyarakat yang diharapkan selaras dengannya. Ini penjelasan budaya, bukan uraian hukum agama yang lengkap." },
  p14: { rujukan: "Seribu Pepatah-Petitih Minangkabau (katalog Perpustakaan Universitas Indonesia)", url: "https://lib.ui.ac.id/file?file=pdf%2Fmetadata-20172148.pdf#page=1", penjelasan: "Menggambarkan prinsip yang tahan menghadapi perubahan. Dalam pemakaian, nilai yang dimaksud tetap perlu dipahami bersama konteks dan perubahan zaman." },
  p15: { rujukan: "Ungkapan umum; bandingkan dengan kumpulan pepatah Minangkabau", url: "https://lib.ui.ac.id/file?file=pdf%2Fmetadata-20172148.pdf#page=1", penjelasan: "Kalau sesuatu telanjur terjadi, kita tidak bisa menghapus masa lalu. Akui akibatnya, perbaiki yang masih bisa diperbaiki, dan ambil pelajaran." },
  p16: {
    rujukan: "Jurnal Filsafat UGM, Vol. 27 No. 1 (2017), hlm. 10",
    url: "https://journal.ugm.ac.id/wisdom/article/download/17240/15644#page=10",
    rujukan_tambahan: [{ rujukan: "Peran Urang Sumando dalam Baralek di Kalumbuk, UNP", url: "https://culture.ppj.unp.ac.id/index.php/csjar/article/download/41/32#page=3" }],
    penjelasan: "Bayangkan membawa wadah penuh minyak: langkah yang goyah dapat membuatnya tumpah. Kiasannya mengajak kita menangani perkara penting dengan cermat dan bijaksana. Dalam konteks hubungan keluarga Minangkabau, ungkapan serupa juga dipakai untuk menggambarkan sikap menjaga perasaan urang sumando; makna khusus ini bergantung pada konteks.",
    makna_kiasan: [
      "Kehati-hatian: menjaga tindakan dan ucapan saat menghadapi perkara yang sensitif.",
      "Kecermatan dan kebijaksanaan: menyelesaikan urusan penting tanpa menimbulkan kerusakan atau menyinggung pihak lain."
    ],
    nuansa_positif: "Bijaksana, cermat, dan pandai menjaga perasaan serta menempatkan diri.",
    nuansa_perlu_diperhatikan: "Jika dipakai untuk menggambarkan seseorang yang terus-menerus takut salah, nuansanya dapat terasa terlalu sungkan atau tegang. Ini penerapan dalam konteks, bukan arti baku pepatahnya.",
    contoh_penggunaan: [
      "Mengurus acara keluarga yang melibatkan banyak pihak perlu bak manatiang minyak panuah: dibicarakan dengan cermat agar tidak ada yang tersinggung.",
      "Saat merawat orang tua yang sedang sakit, kita perlu bak manatiang minyak panuah—lembut dan hati-hati dalam bertindak."
    ]
  },
  p17: { rujukan: "Seribu Pepatah-Petitih Minangkabau (katalog Perpustakaan Universitas Indonesia)", url: "https://lib.ui.ac.id/file?file=pdf%2Fmetadata-20172148.pdf#page=1", penjelasan: "Secara kiasan, mengangkat sesuatu yang lama terendam berarti menghidupkan kembali atau memulihkan hal yang terabaikan. Makna khususnya perlu dilihat dari konteks adat atau persoalan yang sedang dibahas." },
  p18: { rujukan: "Ranah Minang nan Elok, hlm. 28", url: "https://repositori.kemendikdasmen.go.id/28003/2/POLA%20PENGASUHAN%20ANAK%20TRADISIONAL%20DAERAH%20SUMATERA%20BARAT.pdf#page=40", penjelasan: "Perilaku seseorang dapat berdampak pada keluarga atau kelompoknya. Pahami sebagai ajakan bertanggung jawab dan saling menjaga, bukan alasan mempermalukan atau menghukum seseorang secara kolektif." },
  p19: { rujukan: "Duduak Samo Randah, Tagak Samo Tinggi (Minangkabaunews)", url: "https://minangkabaunews.com/duduak-samo-randah-tagak-samo-tinggi/", penjelasan: "Setiap orang punya martabat yang patut dihargai. Peran dan pengalaman bisa berbeda, tetapi tidak boleh menjadi alasan merendahkan orang lain; musyawarah memberi ruang untuk menyampaikan pendapat." },
  p20: { rujukan: "Pola Pengasuhan Anak Tradisional Daerah Sumatera Barat, hlm. 28", url: "https://repositori.kemendikdasmen.go.id/28003/2/POLA%20PENGASUHAN%20ANAK%20TRADISIONAL%20DAERAH%20SUMATERA%20BARAT.pdf#page=40", penjelasan: "Lidah di sini kiasan untuk perkataan. Hindari ucapan yang menghina atau melukai; bila perlu menegur, sampaikan dengan jelas tetapi tetap hormat." },
  p24: { rujukan: "Kedudukan dan Peran Bundo Kanduang dalam Sistem Kekerabatan Matrilineal di Minangkabau, hlm. 75", url: "https://repositori.kemendikdasmen.go.id/13015/1/Kedudukan%20dan%20peran%20bundo%20kanduang.pdf#page=85", penjelasan: "Pituah lengkapnya memasangkan dua sifat: semut tidak mati terinjak melambangkan kelembutan dan keadilan kepada yang kecil; alu yang patah melambangkan ketegasan saat diperlukan. Maksudnya, bersikap lembut tanpa kehilangan ketegasan—bukan bertindak kasar." }
};

export const KOSAKATA: Kosakata[] = [
  // Kata ganti (diri/orang lain) - inti Kato Nan Ampek
  { kata: "ambo", arti: "saya (halus/merendah diri)", kelas: "kata ganti", catatan: "Dipakai saat Kato Mandaki/Malereng untuk merendah; aman untuk konteks hormat.", contoh: "Ampun Mamak, buliah ambo batanyo?", cocokUntuk: ["Kato Mandaki", "Kato Malereng"] },
  { kata: "awak", arti: "saya/aku (akrab) atau kita (tergantung konteks)", kelas: "kata ganti", catatan: "Umum untuk sesama/sehari-hari; hindari ke orang yang sangat dituakan saat resmi.", contoh: "Awak lah makan tadi.", cocokUntuk: ["Kato Mandata"] },
  { kata: "aden/den", arti: "saya (akrab)", kelas: "kata ganti", catatan: "Akrab untuk sebaya atau kepada yang lebih tua dalam suasana dekat; kurang tepat untuk mandaki sangat formal.", contoh: "Den lah sampai tadi.", cocokUntuk: ["Kato Mandata", "Kato Manurun"] },
  { kata: "kau", arti: "kamu (akrab/kasar tergantung nada)", kelas: "kata ganti", catatan: "Boleh ke sebaya akrab; JANGAN dipakai ke orang tua/mamak/mertua.", contoh: "Kau ka pai kama?", cocokUntuk: ["Kato Mandata"] },
  { kata: "ang", arti: "kamu (akrab, biasa untuk sebaya)", kelas: "kata ganti", catatan: "Sebaya/akrab; hindari ke yang dituakan.", contoh: "Ang lah makan?", cocokUntuk: ["Kato Mandata"] },
  { kata: "waang", arti: "kalian/kamu (kasar/kurang hormat bila ke dituakan)", kelas: "kata ganti", catatan: "Hindari ke orang tua/mamak/mertua; bisa terasa menantang.", contoh: "-", cocokUntuk: ["Kato Mandata"] },
  { kata: "badoa", arti: "berdoa", kelas: "kata kerja", catatan: "Gunakan bila maksudnya memanjatkan doa; jangan tertukar dengan 'badao'.", contoh: "Ambo badoa supayo langkah kito dipermudah.", cocokUntuk: ["Kato Malereng", "Kato Mandaki"] },
  { kata: "kito", arti: "kita (inklusif)", kelas: "kata ganti", catatan: "Merangkul lawan bicara; sopan dan ramah untuk ajakan.", contoh: "Eloknyo kito rundingan dulu.", cocokUntuk: "umum" },
  { kata: "awak sadonyo", arti: "kita semua", kelas: "kata ganti", catatan: "Bentuk jamak inklusif.", contoh: "Awak sadonyo bajalan basamo.", cocokUntuk: "umum" },

  // Sapaan
  { kata: "Mamak", arti: "paman (saudara laki-laki ibu); tokoh penting dalam adat Minang", kelas: "sapaan", catatan: "Sapaan hormat; pakai Kato Mandaki.", contoh: "Ampun Mamak, buliah ambo batanyo.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Amak/Mak", arti: "ibu", kelas: "sapaan", catatan: "Sapaan hormat untuk ibu/wanita tua.", contoh: "Tarimo kasih, Mak.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Apak/Pak", arti: "ayah/bapak", kelas: "sapaan", catatan: "Sapaan hormat untuk ayah/laki-laki tua.", contoh: "Mohon Pak, ambo izin dulu.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Uda", arti: "kakak laki-laki", kelas: "sapaan", catatan: "Sapaan hormat/akrab untuk kakak laki-laki.", contoh: "Uda, buliah ambo mintak tolong?", cocokUntuk: ["Kato Mandaki", "Kato Mandata"] },
  { kata: "Uni", arti: "kakak perempuan", kelas: "sapaan", catatan: "Sapaan hormat/akrab untuk kakak perempuan.", contoh: "Tarimo kasih, Uni.", cocokUntuk: ["Kato Mandaki", "Kato Mandata"] },
  { kata: "Mintuo", arti: "mertua", kelas: "sapaan", catatan: "Hubungan malereng; wajib tutur sangat halus.", contoh: "Mohon Mintuo, buliah kito rundingan.", cocokUntuk: ["Kato Malereng"] },
  { kata: "Sumando", arti: "menantu laki-laki (suami anak perempuan)", kelas: "sapaan", catatan: "Posisi adat khusus; tutur harus menjaga malu (malereng).", contoh: "Sumando elok-elok di rantau yo.", cocokUntuk: ["Kato Malereng", "Kato Manurun"] },
  { kata: "Besan", arti: "orang tua dari menantu/menantukan", kelas: "sapaan", catatan: "Hubungan malereng; saling menjaga kehormatan.", contoh: "Mohon Besan, kito rundingan baiak-baiak.", cocokUntuk: ["Kato Malereng"] },
  { kata: "Penghulu", arti: "pemimpin kaum/suku dalam adat Minangkabau", kelas: "sapaan", catatan: "Sangat dituakan; pakai Kato Mandaki/Malereng yang sangat hormat.", contoh: "Ampun Penghulu, ambo mohon petunjuk.", cocokUntuk: ["Kato Mandaki", "Kato Malereng"] },
  { kata: "Sanak", arti: "saudara/kawan (sapaan akrab)", kelas: "sapaan", catatan: "Ramah untuk sebaya atau menasihati yang lebih muda dengan lembut.", contoh: "Sanak, danga dulu yo.", cocokUntuk: ["Kato Mandata", "Kato Manurun"] },
  { kata: "Nak/Dik", arti: "anak/adik (sapaan sayang)", kelas: "sapaan", catatan: "Untuk yang lebih muda; nada membimbing.", contoh: "Nak, cubo mangecek elok-elok.", cocokUntuk: ["Kato Manurun"] },

  // Ungkapan sopan/inti
  { kata: "ampun", arti: "permisi/maaf (ungkapan hormat pembuka)", kelas: "ungkapan", catatan: "Pembuka sangat sopan saat bicara ke yang dituakan.", contoh: "Ampun Mamak, buliah ambo tibo?", cocokUntuk: ["Kato Mandaki", "Kato Malereng"] },
  { kata: "mohon", arti: "mohon/permisi dengan hormat", kelas: "ungkapan", catatan: "Menandakan permintaan yang sopan.", contoh: "Mohon maaf sabalunnyo.", cocokUntuk: ["Kato Mandaki", "Kato Malereng"] },
  { kata: "buliah", arti: "boleh; juga dipakai untuk minta izin", kelas: "ungkapan", catatan: "Cara halus meminta izin/menawarkan.", contoh: "Buliah ambo duduak?", cocokUntuk: ["Kato Mandaki", "Kato Malereng", "Kato Mandata"] },
  { kata: "tarimo kasih", arti: "terima kasih", kelas: "ungkapan", catatan: "Ungkapan syukur; bisa diperhalus dengan 'banyak yo'.", contoh: "Tarimo kasih banyak yo, Mak.", cocokUntuk: "umum" },
  { kata: "patolongannyo", arti: "pertolongannya/bantuannya", kelas: "kata benda", catatan: "Bentuk Minang dari 'pertolongan'; lebih natural daripada 'bantuan' dalam tutur hormat.", contoh: "Tarimo kasih ateh patolongannyo.", cocokUntuk: "umum" },
  { kata: "tarimo budi", arti: "menerima/menyimpan jasa baik", kelas: "ungkapan", catatan: "Ungkapan syukur atas kebaikan; lebih Minang daripada 'berutang budi'.", contoh: "Ambo tarimo budi Mamak jo sanang hati.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "sanang", arti: "senang/gembira", kelas: "kata sifat", catatan: "Dipakai untuk menyampaikan rasa syukur dengan wajar.", contoh: "Ambo sanang bana.", cocokUntuk: "umum" },
  { kata: "minta maaf", arti: "meminta maaf", kelas: "ungkapan", catatan: "Dipakai untuk mengakui salah dengan sopan.", contoh: "Ambo mintak maaf ateh kalakuan ambo.", cocokUntuk: "umum" },
  { kata: "mintak tolong", arti: "meminta tolong", kelas: "ungkapan", catatan: "Sebaiknya ditambah 'buliah/mohon' saat ke yang dituakan.", contoh: "Buliah mintak tolong saketek, Uda?", cocokUntuk: "umum" },
  { kata: "salam", arti: "salam/pemberian hormat", kelas: "ungkapan", catatan: "Pembuka ramah.", contoh: "Assalamu'alaikum, salam ka Mamak.", cocokUntuk: "umum" },
  { kata: "barakallah/insyaAllah", arti: "doa/insya Allah", kelas: "ungkapan", catatan: "Sering dipakai untuk mendoakan/menegaskan niat baik.", contoh: "InsyaAllah ambo jago amanah ko.", cocokUntuk: "umum" },

  // Kata kerja umum
  { kata: "rundiang", arti: "berunding/musyawarah", kelas: "kata kerja", catatan: "Kata kunci adat untuk menyelesaikan masalah dengan mufakat; sangat tepat untuk malereng.", contoh: "Eloknyo kito rundingan dulu.", cocokUntuk: ["Kato Malereng", "Kato Mandata"] },
  { kata: "batanyo", arti: "bertanya", kelas: "kata kerja", catatan: "Gunakan dengan permisi saat ke yang dituakan.", contoh: "Buliah ambo batanyo saketek?", cocokUntuk: "umum" },
  { kata: "manyampaikan", arti: "menyampaikan", kelas: "kata kerja", catatan: "Lebih halus daripada 'bilang' langsung.", contoh: "Ambo nio manyampaikan maksud ambo.", cocokUntuk: ["Kato Mandaki", "Kato Malereng"] },
  { kata: "maharok", arti: "mengharap", kelas: "kata kerja", catatan: "Halus untuk menyampaikan harapan/restu.", contoh: "Ambo maharok restu Mamak.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "danga", arti: "dengar", kelas: "kata kerja", catatan: "Biasa dipakai dalam nasihat: 'danga dulu'.", contoh: "Danga dulu panjalehan ko.", cocokUntuk: "umum" },
  { kata: "manjago", arti: "menjaga", kelas: "kata kerja", catatan: "Dipakai untuk menjaga sikap/amanah/keluarga.", contoh: "Ambo akan manjago amanah ko.", cocokUntuk: "umum" },
  { kata: "pai", arti: "pergi", kelas: "kata kerja", catatan: "Kata dasar umum.", contoh: "Ambo nio pai marantau.", cocokUntuk: "umum" },
  { kata: "tibo", arti: "tiba/datangi", kelas: "kata kerja", catatan: "Umum; 'talabek tibo' = terlambat tiba.", contoh: "Ambo talabek tibo.", cocokUntuk: "umum" },
  { kata: "makan/mamam", arti: "makan", kelas: "kata kerja", catatan: "Kata sehari-hari.", contoh: "Lah makan sanak?", cocokUntuk: "umum" },
  { kata: "duduak", arti: "duduk/tinggal", kelas: "kata kerja", catatan: "Juga bisa berarti bermukim.", contoh: "Buliah ambo duduak di siko?", cocokUntuk: "umum" },
  { kata: "manolong", arti: "menolong", kelas: "kata kerja", catatan: "Nilai tolong-menolong.", contoh: "Tarimo kasih lah manolong ambo.", cocokUntuk: "umum" },
  { kata: "mangakui", arti: "mengakui", kelas: "kata kerja", catatan: "Untuk mengakui kesalahan dengan jujur.", contoh: "Ambo mangakui kalaluan ambo.", cocokUntuk: "umum" },

  // Kata sifat/keterangan
  { kata: "elok", arti: "baik/bagus", kelas: "kata sifat", catatan: "Sering untuk menyarankan dengan halus: 'eloknyo...'", contoh: "Eloknyo kito rundingan dulu.", cocokUntuk: "umum" },
  { kata: "rancak", arti: "bagus/baik/indah", kelas: "kata sifat", catatan: "Pujian halus; sering dipakai di malereng sebelum menyampaikan keberatan.", contoh: "Rancak bana usua tu.", cocokUntuk: "umum" },
  { kata: "saketek", arti: "sedikit", kelas: "kata sifat", catatan: "Untuk merendahkan permintaan/pendapat.", contoh: "Buliah ambo batanyo saketek?", cocokUntuk: ["Kato Mandaki", "Kato Malereng"] },
  { kata: "lambek", arti: "lembut/pelan", kelas: "kata sifat", catatan: "Dipakai untuk menasihati: 'lambek-lambek' (lembut-lembut).", contoh: "Mangecek lambek-lambek yo.", cocokUntuk: ["Kato Manurun", "Kato Mandaki"] },
  { kata: "bana", arti: "sekali/benar-benar", kelas: "partikel", catatan: "Penguat; hati-hati jangan terdengar menyindir.", contoh: "Rancak bana.", cocokUntuk: "umum" },
  { kata: "sopan", arti: "sopan", kelas: "kata sifat", catatan: "Nilai tutur yang dijaga.", contoh: "Mangecek nan sopan.", cocokUntuk: "umum" },

  // Partikel/penghalus
  { kata: "yo", arti: "ya (penghalus/penegas ramah)", kelas: "partikel", catatan: "Melembutkan kalimat.", contoh: "Jan lupo yo.", cocokUntuk: "umum" },
  { kata: "lah", arti: "partikel penegas/sudah", kelas: "partikel", catatan: "Wajar dalam percakapan Minang.", contoh: "Ambo lah tibo.", cocokUntuk: "umum" },
  { kata: "kok", arti: "kalau/jika (juga penghalus)", kelas: "partikel", catatan: "Membuat ajakan/pertanyaan lebih lembut.", contoh: "Baa kok kito rundingan dulu?", cocokUntuk: "umum" },
  { kata: "ndak/indak", arti: "tidak", kelas: "partikel", catatan: "Bentuk negasi umum; 'indak' sedikit lebih halus/formal.", contoh: "Ambo indak barek hati.", cocokUntuk: "umum" },
  { kata: "jan", arti: "jangan", kelas: "partikel", catatan: "Larangan; di manurun sebaiknya dipakai lembut.", contoh: "Jan kareh-kareh yo, Nak.", cocokUntuk: "umum" },
  { kata: "cubo", arti: "coba", kelas: "partikel", catatan: "Penghalus perintah/saran, khas manurun.", contoh: "Cubo danga dulu.", cocokUntuk: ["Kato Manurun", "Kato Mandata"] },
  { kata: "bia", arti: "biar/agar", kelas: "partikel", catatan: "Dipakai untuk maksud/tujuan.", contoh: "Bia elok hasilnyo.", cocokUntuk: "umum" },
  { kata: "do", arti: "saja/dong (partikel penegas akrab)", kelas: "partikel", catatan: "Sangat akrab; jangan ke yang dituakan.", contoh: "Duduak dulu do.", cocokUntuk: ["Kato Mandata"] },

  // Kata benda/konsep adat
  { kata: "musyawarah/mufakat", arti: "musyawarah/kesepakatan bersama", kelas: "kata benda", catatan: "Nilai inti pengambilan keputusan adat.", contoh: "Bulek kato dek mufakat.", cocokUntuk: "umum" },
  { kata: "adat", arti: "aturan/kebiasaan luhur yang diwariskan", kelas: "kata benda", catatan: "Landasan etika Minangkabau.", contoh: "Manjago adaik basandi syarak.", cocokUntuk: "umum" },
  { kata: "sopan santun", arti: "tata krama dalam sikap dan tutur", kelas: "kata benda", catatan: "Tujuan utama Kato Nan Ampek.", contoh: "Manjago sopan santun.", cocokUntuk: "umum" },
  { kata: "restu", arti: "izin/doa restu", kelas: "kata benda", catatan: "Penting saat meminta izin ke orang tua/mamak.", contoh: "Ambo maharok restu Mamak.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "kaluarga", arti: "keluarga", kelas: "kata benda", catatan: "Pusat nilai dalam adat Minang.", contoh: "Untuak kabaiakan kaluarga.", cocokUntuk: "umum" },
  { kata: "rantau", arti: "perantauan/daerah luar kampung", kelas: "kata benda", catatan: "Budaya merantau bagian dari kehidupan Minang.", contoh: "Pai marantau manuntuik ilimu.", cocokUntuk: "umum" },
  { kata: "abak", arti: "ayah", kelas: "sapaan", catatan: "Arti disesuaikan dengan koreksi pengguna.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "atok", arti: "atap", kelas: "kata benda", catatan: "Arti disesuaikan dengan koreksi pengguna.", cocokUntuk: "umum" },
  { kata: "ijau", arti: "hijau", kelas: "kata sifat", catatan: "Arti disesuaikan dengan koreksi pengguna.", cocokUntuk: "umum" },
  { kata: "Ajo", arti: "Kata sapaan untuk saudara laki-laki yang lebih tua di daerah Pariaman. Kata sapaan secara umum kepada laki-laki yang dianggap lebih tua di daerah Pariaman; setara uda.", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Aluang", arti: "Peti besar yang selalu dijaga, tempat menyimpan pusaka atau surat berharga lain. Sebutan untuk orang yang paling mengetahui seluk-beluk adat dan permasalahannya, tempat orang bertanya tentang permasalahan adat.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Amai", arti: "Ibu. Panggilan kepada istri mamak", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Ampuh", arti: "Banjir; bah; sebak", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Anak bola", arti: "Kata kiasan untuk menyebut pencopet.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Anak sasian", arti: "Murid; pelajar; orang yang berguru", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Ancak-ancak", arti: "Tidak memedulikan baik buruknya, untung ruginya, dan sebagainya. Gila-gilaan; main-main", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Andan", arti: "Berkerabat (bersanak) dekat karena perkawinan, bukan karena hubungan darah.", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Andung", arti: "Nenek", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Anggung Gaya", arti: "Bingung (tidak tahu mana yang harus diturut atau dipilih).", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Angku", arti: "Mamak (dari pihak ibu); paman. Kata sapaan kepada orang yang patut dihormati. Kakek", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Anyir", arti: "Kiasan untuk anak yang masih kecil, yang belum dapat diajak berunding.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Manurun"] },
  { kata: "Arai pinang", arti: "Penganan tradisional Minangkabau yang digoreng, terbuat dari terigu, diberi air, garam, dan dicetak dengan menggunakan mayang pinang.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Arang", arti: "Mulut", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Azam", arti: "Tujuan; cita-cita; maksud", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Bagak", arti: "Berani, gagah, dan tidak takut menghadapi tantangan.", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Bailau", arti: "Sastra lisan Minangkabau di daerah Bayang, Pesisir Selatan, dalam bentuk pantun yang dilagukan oleh kaum perempuan untuk mengusir harimau yang masuk kampung.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Baka", arti: "Keluarga yang menurunkan. Asal keturunan", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Bako", arti: "Keluarga dari pihak ayah", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Balapak", arti: "Kain songket dari Minangkabau, terbuat dari benang katun dan emas yang ditenun dengan tangan, biasa dipakai pada upacara adat.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Balubua", arti: "Tempat menyimpan padi yang diletakkan di tengah rumah, dapat sekaligus berfungsi sebagai tempat tidur.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Bansat", arti: "Gembel; miskin", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Batombe", arti: "Berbalas pantun yang diiringi alat musik rebab, kesenian khas Nagari Abai, Solok Selatan, Sumatra Barat.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Beka", arti: "Kelak", kelas: "partikel", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Belahan", arti: "Sanak saudara; kaum keluarga (seketurunan).", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Berawai", arti: "Kecewa; dengan tangan hampa.", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Bercura-cura", arti: "Mengeluarkan perkataan yang keji-keji (karena marah dan sebagainya).", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Berdapat", arti: "Sesuai; cocok. Bertemu (dengan); berjumpa (dengan)", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Bersisurut", arti: "Mundur; mengundurkan diri", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Bersitungkin", arti: "Bekerja keras dan bersungguh-sungguh tanpa mengenal lelah.", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Bertalah-talah", arti: "Tergesa-gesa; terburu-buru", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Besan mendaki", arti: "Ibu atau ayah dari menantu laki-laki.", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Malereng"] },
  { kata: "Besan menurun", arti: "Ibu atau ayah dari menantu perempuan.", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Malereng"] },
  { kata: "Binawah", arti: "Binatang (untuk memaki)", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Bingit", arti: "Iri hati; dengki", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Bundak", arti: "Kacau; rusuh; huru-hara", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Burakah", arti: "Sombong", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Cabuh", arti: "(dalam keadaan) kacau; rusuh; heboh", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Cakak", arti: "Perkelahian", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Carah", arti: "Cencang. Jual secara eceran", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Cecak", arti: "Cubit", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Cigak", arti: "Kera", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Da", arti: "Kata sapaan adik kepada kakak laki-laki; abang. Kata pengganti dari uda.", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki", "Kato Mandata"] },
  { kata: "Dadih jalang", arti: "(air) susu encer", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Dansanak", arti: "Sanak; saudara; sanak saudara", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Datu", arti: "Orang yang pandai tentang ramu-ramuan obat; dukun.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Datuk", arti: "Penghulu adat. Jin atau hantu penunggu (suatu tempat dan sebagainya). Berhala; toapekong. Kata lain harimau", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki", "Kato Malereng"] },
  { kata: "Dek", arti: "Bentuk singkatan dari oleh karena; oleh sebab.", kelas: "partikel", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Enap", arti: "Diam (tidak bergerak dan tidak berkata-kata)", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Engku", arti: "Paman; mamak (dari pihak ibu). Kata sapaan kepada kakek (datuk). Sebutan (kata sapaan) untuk laki-laki dewasa sebaya yang tidak dikenal; angku.", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Etek", arti: "Adik perempuan ayah atau adik perempuan ibu; bibi; makcik.", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Gabak", arti: "Redup. Mendung (awan mengandung hujan)", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Gabir", arti: "Kikuk; canggung; tidak tangkas; belum biasa; belum begitu pandai.", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Gapuk", arti: "Tambun; gemuk", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Gatang", arti: "Pemberian atau hadiah berupa kain dari pihak keluarga yang meninggal", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Gawal", arti: "Khilaf; keliru; salah", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Guguk", arti: "Bukit kecil", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Indu", arti: "Induk; nenek moyang", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Inyik", arti: "Nenek; kakek", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Jalang", arti: "Pergi ke. Kata turunan: menjalang (berkunjung)", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Jejap", arti: "Jijik", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Jenang", arti: "Orang yang mengatur perjamuan", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Jombang", arti: "Elok; cantik; tampan", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Kebaji", arti: "Guna-guna yang membuat suami istri saling berbantah sehingga bercerai.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Kecandan", arti: "Senda gurau; kelakar", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Kelaluan", arti: "Maksud; tujuan", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan. Dalam templat Mamak, 'kalaluan' dipakai sebagai kesalahan.", cocokUntuk: "umum" },
  { kata: "Kelimpanan", arti: "Mata yang kemasukan oleh benda kecil (seperti debu, gas) sehingga mata menjadi sakit; kena kelilip.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Ketek", arti: "Kecil; sedikit", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Korong", arti: "Daerah (bagian) yang termasuk dalam lingkungan kampung; lingkungan kampung.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Kucing air", arti: "Kiasan sebagai sebutan untuk orang yang berkhianat kepada temannya.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Kuncit", arti: "Paling terakhir; paling belakang", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Kuyu", arti: "Penakut", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Lahak", arti: "Bau busuk", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Langsir", arti: "Kurus", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Lengkanas", arti: "Penghasut; pengkhianat", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Lengong", arti: "Menoleh. Menengok (melawat)", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Loloh", arti: "Longgar (tentang baju, cincin, dan sebagainya)", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Mandeh", arti: "Mak; ibu", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Manjujai", arti: "Mendendangkan petuah, nasihat, dan cerita yang mendidik sebelum anak tidur; meninabobokan. Tradisi mendendangkan anak sebelum tidur yang kerap dilombakan.", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Manurun"] },
  { kata: "Marah", arti: "Gelar anak sutan yang menikah dengan perempuan biasa atau putri (bangsawan) dengan laki-laki biasa", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan, berbeda dengan arti Indonesia umum.", cocokUntuk: "umum" },
  { kata: "Marapulai", arti: "Mempelai (laki-laki)", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Melesang", arti: "Mengendarai (kerbau, sepeda, dan sebagainya) dengan mengangkangi", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Memalun", arti: "Memeluk; membelit", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Meminang-minang", arti: "Menimang-nimang", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Memperdiarkan", arti: "Membiarkan; mendiamkan.", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Memugar", arti: "Melakukan dengan sungguh-sungguh", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Mencilok", arti: "Mengambil milik orang secara tidak sah; mencuri; mencopet.", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Mendingin", arti: "Agak kurang sehat; meriang", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Mengepit daun kunyit", arti: "Memuji-muji diri sendiri", kelas: "ungkapan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Muncus", arti: "Tidak manjur; tidak mempan", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Muno", arti: "Hilang ingatan (terdiam termenung-menung dan sebagainya) karena diguna-gunai orang.", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Nagari", arti: "Wilayah atau sekumpulan kampung yang dipimpin (dikepalai) oleh seorang penghulu; distrik.", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Ni", arti: "Kata pengganti uni (kakak perempuan)", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki", "Kato Mandata"] },
  { kata: "Ninik", arti: "Nenek. Gabungan kata: ninik mamak (penghulu adat dan orang tua-tua)", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "Nyanyang", arti: "Tidak tenang hati; gelisah; resah", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Ongok", arti: "Bodoh; tolol", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Paja", arti: "Anak-anak; budak", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Manurun"] },
  { kata: "Pakau", arti: "Bingung, pusing, kacau (tentang perasaan)", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Panar", arti: "Tercengang; termangu-mangu; terheran-heran", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Parapati", arti: "Merpati", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Parewa", arti: "Penjahat; perusuh", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Pasumandan", arti: "Semua perempuan yang menjadi istri dari laki-laki yang sekaum. Pengiring pengantin (biasanya terdiri atas beberapa orang perempuan muda).", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Pedusi", arti: "Perempuan. Istri", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Pembayan", arti: "Saudara ipar; biras", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Malereng"] },
  { kata: "Petitih", arti: "Peribahasa; pepatah", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Pitawat", arti: "Nasihat; petuah", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Porah", arti: "Suka menghamburkan atau memboroskan uang; boros; royal", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Rang", arti: "Orang", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Rangak", arti: "Gaduh; ribut", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Rangkai hati", arti: "(orang) yang disayangi; kekasih; jantung hati", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Rangkaya", arti: "Orang kaya (sebutan)", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Rasian", arti: "Mimpi (terutama yang mengandung arti atau alamat)", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Rinai", arti: "Gerimis; rintik-rintik; tetes-tetes (tentang hujan)", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Sabak", arti: "Muram; suram. Redup (tentang cuaca); mendung. Berlinang (tentang air mata)", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Sansai", arti: "Banyak derita; sengsara. Sedih sekali", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Santing", arti: "Bagus sekali; amat elok", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Saring", arti: "Ramping; langsing", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Sarit", arti: "Sukar; susah hidup. Kiasan untuk miskin", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Sejemang", arti: "Sebentar", kelas: "partikel", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Serawal", arti: "Seluar; celana", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Singgan", arti: "Sehingga", kelas: "partikel", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Sipangkalan", arti: "Tuan rumah", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Suak", arti: "Urung; batal", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Suni", arti: "Sunyi", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Tabik", arti: "(ungkapan untuk memberi) salam; selamat (pagi, siang, malam); assalamualaikum; sepada. Perbuatan menghormati. Maaf (dikatakan apabila masuk ke tempat yang keramat dan sebagainya).", kelas: "ungkapan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Takah", arti: "Tampan; gagah; cakap. Sikap; tingkah", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Tembak", arti: "Tuju; arah; maksud", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Tengak", arti: "Bingung", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Terampai jamur", arti: "Waktu pagi kira-kira pukul delapan", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Terangah", arti: "Payah. Tercengang (tidak dapat berkata-kata)", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Ucok", arti: "Berunding dengan damai. Berdamai", kelas: "kata kerja", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Malereng", "Kato Mandata"] },
  { kata: "Udi", arti: "Sial; malang", kelas: "kata sifat", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Udu", arti: "Musuh", kelas: "kata benda", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: "umum" },
  { kata: "Uniang", arti: "Panggilan untuk kakak perempuan, digunakan khusus di daerah Pariaman.", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Mandaki", "Kato Mandata"] },
  { kata: "Upik", arti: "Kata sapaan kepada anak perempuan.", kelas: "sapaan", catatan: "KBBI VI Daring (Kumparan); arti sumber dipertahankan.", cocokUntuk: ["Kato Manurun"] },
  { kata: "Nenek", arti: "nenek; sapaan hormat untuk orang tua dalam keluarga", kelas: "sapaan", catatan: "Lawan bicara yang dituakan; pakai Kato Mandaki.", cocokUntuk: ["Kato Mandaki"] },
  { kata: "mambali", arti: "membeli", kelas: "kata kerja", catatan: "Kata kerja Minang untuk 'membeli'; lebih natural daripada 'beli' dalam tutur hormat.", cocokUntuk: "umum" },
  { kata: "dijua", arti: "dijual", kelas: "kata kerja", catatan: "Menunjukkan barang yang dijual oleh seseorang; dipakai dalam kurasi beli dari Nenek.", cocokUntuk: "umum" },
  { kata: "baju", arti: "baju/pakaian", kelas: "kata benda", catatan: "Kata benda sehari-hari yang aman dipakai dalam tutur Minang.", cocokUntuk: "umum" },
  { kata: "baa hargonyo", arti: "berapa harganya", kelas: "ungkapan", catatan: "Cara sopan menanyakan harga; cocok setelah menyampaikan maksud membeli.", cocokUntuk: ["Kato Mandaki", "Kato Mandata"] }
];

export type MamakKunci = "terima-kasih" | "minta-maaf" | "minta-restu" | "menolak" | "padanan-gaul" | "umum";

export interface MamakKosa {
  kata: string;
  arti: string;
  catatan: string;
}

export interface MamakTemplate {
  kunci: MamakKunci;
  ringkas: string;
  halus: string;
  fonetikRingkas: string;
  fonetikHalus: string;
  artiRingkas: string;
  artiHalus: string;
  saranEvaluasi: string;
  kosakata: MamakKosa[];
  lakukan: string[];
  hindari: string[];
  petatahId: string;
}

const MAMAK_TEMPLATES: MamakTemplate[] = [
  {
    kunci: "terima-kasih",
    ringkas: "Mamak, tarimo kasih banyak ateh patolongannyo. Ambo sanang bana.",
    halus: "Ampun Mamak, tarimo kasih banyak ateh patolongannyo. Ambo tarimo budi Mamak jo sanang hati.",
    fonetikRingkas: "Ma-mak, ta-ri-mo ka-sih ba-nyak ateh pa-to-long-an-nyo. Am-bo sa-nang ba-na.",
    fonetikHalus: "Ampun Ma-mak, ta-ri-mo ka-sih ba-nyak ateh pa-to-long-an-nyo. Am-bo ta-ri-mo bu-di Ma-mak jo sa-nang ha-ti.",
    artiRingkas: "Mamak, terima kasih banyak atas pertolongannya. Saya sangat senang.",
    artiHalus: "Mohon Mamak, terima kasih banyak atas pertolongannya. Saya menerima kebaikan Mamak dengan senang hati.",
    saranEvaluasi: "Ampun Mamak, tarimo kasih banyak ateh patolongannyo. Ambo tarimo budi Mamak jo sanang hati.",
    kosakata: [
      { kata: "ambo", arti: "saya (merendah diri)", catatan: "Wajib untuk Kato Mandaki; jangan diganti 'den/awak'." },
      { kata: "Mamak", arti: "paman dari pihak ibu", catatan: "Sapaan hormat yang menentukan Kato Mandaki." },
      { kata: "tarimo kasih", arti: "terima kasih", catatan: "Ungkapan syukur yang sopan; hindari 'makasi'." },
      { kata: "patolongannyo", arti: "pertolongannya", catatan: "Bentuk Minang untuk 'bantuannya'." },
      { kata: "tarimo budi", arti: "menerima jasa baik", catatan: "Lebih natural daripada 'berutang budi'." }
    ],
    lakukan: ["Pakai 'ambo' untuk menyebut diri.", "Awali dengan 'Ampun Mamak' dan 'tarimo kasih banyak'."],
    hindari: ["den/awak untuk diri sendiri", "makasi/ya menggantikan tarimo kasih", "'berutang budi' dalam kalimat Minang"],
    petatahId: "p5"
  },
  {
    kunci: "minta-maaf",
    ringkas: "Ampun Mamak, ambo mintak maaf ateh kalaluan ambo tadi.",
    halus: "Ampun Mamak, barek hati ambo manyampaikan ko. Ambo mintak maaf nan sabana-bana ateh kalaluan ambo, mudah-mudahan Mamak berkenan maafkan ambo.",
    fonetikRingkas: "Am-pun Ma-mak, am-bo min-tak ma-af ateh ka-la-lu-an am-bo tadi.",
    fonetikHalus: "Am-pun Ma-mak, ba-rek ha-ti am-bo ma-nyam-pai-kan ko. Am-bo min-tak ma-af nan sa-ba-na-ba-na ateh ka-la-lu-an am-bo, mu-dah-mu-dah Ma-mak ber-ke-nan ma-af-kan am-bo.",
    artiRingkas: "Mohon Mamak, saya minta maaf atas kesalahan saya tadi.",
    artiHalus: "Mohon Mamak, dengan berat hati saya menyampaikan ini. Saya minta maaf sungguh-sungguh atas kesalahan saya, semoga Mamak berkenan memaafkan saya.",
    saranEvaluasi: "Ampun Mamak, barek hati ambo manyampaikan ko. Ambo mintak maaf nan sabana-bana ateh kalaluan ambo, mudah-mudahan Mamak berkenan maafkan ambo.",
    kosakata: [
      { kata: "ampun", arti: "permisi/maaf hormat", catatan: "Pembuka wajib saat meminta maaf ke yang dituakan." },
      { kata: "ambo", arti: "saya (merendah diri)", catatan: "Bentuk diri untuk Kato Mandaki." },
      { kata: "mintak maaf", arti: "meminta maaf", catatan: "Ungkapan pengakuan salah yang sopan." },
      { kata: "barek hati", arti: "berat hati", catatan: "Menunjukkan penyesalan tanpa berlebihan." },
      { kata: "kalaluan", arti: "kesalahan", catatan: "Lebih halus daripada 'salahku'." }
    ],
    lakukan: ["Akui kesalahan dengan 'ambo mintak maaf'.", "Sertakan 'ampun' sebagai pembuka hormat."],
    hindari: ["den/awak untuk diri sendiri", "alasan yang terkesan membela diri", "nada menantang"],
    petatahId: "p1"
  },
  {
    kunci: "minta-restu",
    ringkas: "Ampun Mamak, buliah ambo manuntuik ilimu ka Padang? Ambo maharok restu Mamak.",
    halus: "Ampun Mamak, ambo nio manuntuik ilimu ka Padang. Alah ambo pikia masak-masak, buliah ambo maharok restu Mamak?",
    fonetikRingkas: "Am-pun Ma-mak, bu-liah am-bo ma-nun-tuik i-li-mu ka Pa-dang? Am-bo ma-ha-rok res-tu Ma-mak.",
    fonetikHalus: "Am-pun Ma-mak, am-bo nio ma-nun-tuik i-li-mu ka Pa-dang. A-lah am-bo pi-kia ma-sak-ma-sak, bu-liah am-bo ma-ha-rok res-tu Ma-mak?",
    artiRingkas: "Mohon Mamak, boleh saya menuntut ilmu ke Padang? Saya mengharapkan restu Mamak.",
    artiHalus: "Mohon Mamak, saya ingin menuntut ilmu ke Padang. Sudah saya pikirkan matang-matang, boleh saya memohon restu Mamak?",
    saranEvaluasi: "Ampun Mamak, ambo nio manuntuik ilimu ka Padang. Alah ambo pikia masak-masak, buliah ambo maharok restu Mamak?",
    kosakata: [
      { kata: "ampun", arti: "permisi hormat", catatan: "Pembuka sebelum meminta restu." },
      { kata: "buliah", arti: "boleh", catatan: "Menandakan permintaan izin, bukan tuntutan." },
      { kata: "ambo", arti: "saya (merendah diri)", catatan: "Bentuk diri Kato Mandaki." },
      { kata: "manuntuik ilimu", arti: "menuntut ilmu", catatan: "Ungkapan merantau untuk belajar." },
      { kata: "maharok restu", arti: "mengharapkan restu", catatan: "Cara halus meminta doa/izin." }
    ],
    lakukan: ["Pakai 'buliah' saat meminta izin.", "Sampaikan niat dengan 'ambo maharok restu Mamak'."],
    hindari: ["den/awak untuk diri sendiri", "waang/kau untuk Mamak", "menuntut restu tanpa permisi"],
    petatahId: "p4"
  },
  {
    kunci: "menolak",
    ringkas: "Mohon Mamak, ambo hargoi bana ajakannyo. Kali ko ambo alun bisa ikuik dulu.",
    halus: "Ampun Mamak, tarimo kasih alah diajak. Ambo hargoi bana, cuma kali ko ambo alun bisa ikuik. Mudah-mudahan lain wakatu ambo bisa basamo.",
    fonetikRingkas: "Mo-hon Ma-mak, am-bo har-goi ba-na a-jak-an-nyo. Ka-li ko am-bo a-lun bi-sa i-kuik du-lu.",
    fonetikHalus: "Am-pun Ma-mak, ta-ri-mo ka-sih a-lah di-a-jak. Am-bo har-goi ba-na, cu-ma ka-li ko am-bo a-lun bi-sa i-kuik. Mu-dah-mu-dah la-in wa-ka-tu am-bo bi-sa ba-sa-mo.",
    artiRingkas: "Mohon Mamak, saya sangat menghargai ajakannya. Kali ini saya belum bisa ikut dulu.",
    artiHalus: "Mohon Mamak, terima kasih sudah diajak. Saya sangat menghargainya, namun kali ini saya belum bisa ikut. Semoga lain waktu saya bisa bersama.",
    saranEvaluasi: "Ampun Mamak, tarimo kasih alah diajak. Ambo hargoi bana, cuma kali ko ambo alun bisa ikuik. Mudah-mudahan lain wakatu ambo bisa basamo.",
    kosakata: [
      { kata: "mohon", arti: "permisi hormat", catatan: "Melunakkan penolakan." },
      { kata: "ambo", arti: "saya (merendah diri)", catatan: "Bentuk diri Kato Mandaki." },
      { kata: "hargoi", arti: "hargai", catatan: "Mengakui niat baik sebelum menolak." },
      { kata: "alun", arti: "belum", catatan: "Penolakan halus, bukan 'indak' keras." },
      { kata: "basamo", arti: "bersama", catatan: "Menutup dengan harapan kebersamaan." }
    ],
    lakukan: ["Hargai ajakan sebelum menyatakan tidak bisa.", "Gunakan 'alun bisa' agar tidak terasa menolak keras."],
    hindari: ["den/awak untuk diri sendiri", "penolakan langsung tanpa sapaan", "alasan yang menyudutkan Mamak"],
    petatahId: "p7"
  },
  {
    kunci: "padanan-gaul",
    ringkas: "Mamak, bantu ambo carian kato Minang nan sopan untuak mangecek ko.",
    halus: "Ampun Mamak, ambo nio baraja mangecek Minang nan elok. Buliah Mamak tunjuakan kato nan labiah sopan?",
    fonetikRingkas: "Ma-mak, ban-tu am-bo ca-ri-an ka-to Mi-nang nan so-pan un-tuak ma-nge-cek ko.",
    fonetikHalus: "Am-pun Ma-mak, am-bo nio ba-ra-ja ma-nge-cek Mi-nang nan e-lok. Bu-liah Ma-mak tun-ju-a-kan ka-to nan la-bi-ah so-pan?",
    artiRingkas: "Mamak, bantu saya carikan kata Minang yang sopan untuk mengatakan ini.",
    artiHalus: "Mohon Mamak, saya ingin belajar berbicara Minang yang baik. Bolehkah Mamak tunjukkan kata yang lebih sopan?",
    saranEvaluasi: "Ampun Mamak, ambo nio baraja mangecek Minang nan elok. Buliah Mamak tunjuakan kato nan labiah sopan?",
    kosakata: [
      { kata: "ambo", arti: "saya (merendah diri)", catatan: "Bentuk diri Kato Mandaki." },
      { kata: "buliah", arti: "boleh", catatan: "Membuat permintaan terasa sopan." },
      { kata: "baraja", arti: "belajar", catatan: "Menunjukkan sikap rendah hati." },
      { kata: "elok", arti: "baik", catatan: "Kata penilaian yang halus." },
      { kata: "sopan", arti: "sopan", catatan: "Tujuan dari permintaan ini." }
    ],
    lakukan: ["Nyatakan bahwa kamu sedang belajar.", "Minta Mamak menunjukkan padanan yang lebih sopan."],
    hindari: ["den/awak untuk diri sendiri", "mengira bahasa gaul sudah benar", "menyuruh Mamak tanpa 'buliah'"],
    petatahId: "p8"
  },
  {
    kunci: "umum",
    ringkas: "Ampun Mamak, ambo nio manyampaikan maksud ambo jo elok.",
    halus: "Ampun Mamak, sabalun jo sasudahnyo ambo mintak maaf. Baa kok ambo manyampaikan maksud ambo ko jo elok?",
    fonetikRingkas: "Am-pun Ma-mak, am-bo nio ma-nyam-pai-kan maksud am-bo jo e-lok.",
    fonetikHalus: "Am-pun Ma-mak, sa-ba-lun jo sa-su-dah-nyo am-bo min-tak ma-af. Baa kok am-bo ma-nyam-pai-kan maksud am-bo ko jo e-lok?",
    artiRingkas: "Mohon Mamak, saya ingin menyampaikan maksud saya dengan baik.",
    artiHalus: "Mohon Mamak, sebelum dan sesudahnya saya minta maaf. Bagaimana kalau saya menyampaikan maksud saya ini dengan baik?",
    saranEvaluasi: "Ampun Mamak, sabalun jo sasudahnyo ambo mintak maaf. Baa kok ambo manyampaikan maksud ambo ko jo elok?",
    kosakata: [
      { kata: "ampun", arti: "permisi hormat", catatan: "Pembuka Kato Mandaki." },
      { kata: "ambo", arti: "saya (merendah diri)", catatan: "Bentuk diri Kato Mandaki." },
      { kata: "manyampaikan", arti: "menyampaikan", catatan: "Lebih halus daripada 'bilang'." },
      { kata: "maksud", arti: "maksud/niat", catatan: "Menjelaskan tujuan dengan rapi." },
      { kata: "elok", arti: "baik", catatan: "Penutup yang merendah." }
    ],
    lakukan: ["Awali dengan 'Ampun Mamak'.", "Gunakan 'ambo' dan kalimat permisi."],
    hindari: ["den/awak untuk diri sendiri", "waang/kau untuk Mamak", "nada memerintah"],
    petatahId: "p12"
  }
];

export function isMamakLawan(lawanBicara: string): boolean {
  return /mamak|ortu|orang tua|ibu|bapak|apak|\bmak\b|\bpak\b|guru|tetua/i.test(lawanBicara || "");
}

export function getMamakTemplate(situasi: string): MamakTemplate {
  const s = (situasi || "").toLowerCase();
  if (/terima kasih|tarimo kasih|makasi|berterima kasih|mengucapkan/.test(s)) return MAMAK_TEMPLATES[0];
  if (/maaf|mengakui|kalaluan/.test(s)) return MAMAK_TEMPLATES[1];
  if (/restu|izin|marantau|merantau|kuliah|manuntuik ilimu/.test(s)) return MAMAK_TEMPLATES[2];
  if (/menolak|tolak|alun bisa|ndak bisa/.test(s)) return MAMAK_TEMPLATES[3];
  if (/padanan|gaul|kato minang|bahasa minang|terjemah/.test(s)) return MAMAK_TEMPLATES[4];
  return MAMAK_TEMPLATES[5];
}

export function getPetatahById(id: string): PetatahPetitih {
  return PETATAH_PETITIH.find((p) => p.id === id) || PETATAH_PETITIH[0];
}

// Helper functions

export function pickPetatah(context: string): PetatahPetitih {
  const ctx = context.toLowerCase();
  const match = PETATAH_PETITIH.filter((p) => p.konteks.some((k) => ctx.includes(k.toLowerCase())));
  const pool = match.length > 0 ? match : PETATAH_PETITIH;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function buildKnowledgeContext(): string {
  const kato = KATO_NAN_AMPEK.map(
    (k) => `- ${k.name} (${k.kepada})\n  Ciri: ${k.ciri}\n  Logat: ${k.logat}\n  Contoh: ${k.contoh.join(" | ")}\n  Hindari: ${k.hindari.join(", ")}`
  ).join("\n");
  const kosa = KOSAKATA.map((k) => `- ${k.kata} = ${k.arti} [${k.kelas}] (${k.catatan})${k.contoh ? ` Contoh: ${k.contoh}` : ""}`).join("\n");
  const petitih = PETATAH_PETITIH.map((p) => `- "${p.teks}" | Arti: ${p.arti} | Makna: ${p.makna}`).join("\n");
  const rujukan = SUMBER_RUJUKAN.map((r) => `- ${r}`).join("\n");
  return `RUJUKAN:\n${rujukan}\n\nKATO NAN AMPEK:\n${kato}\n\nKOSA KATA MINANG KURASI (makna mengacu kamus/rujukan):\n${kosa}\n\nPETATAH-PETITIH KURASI (pilih yang paling relevan, JANGAN mengarang pepatah baru; arti/makna HARUS persis):\n${petitih}`;
}

export function normalizeKatoName(name: string): KatoType {
  const n = (name || "").toLowerCase();
  if (n.includes("manurun")) return "Kato Manurun";
  if (n.includes("mandata")) return "Kato Mandata";
  if (n.includes("malereng") || n.includes("malereang")) return "Kato Malereng";
  return "Kato Mandaki";
}
