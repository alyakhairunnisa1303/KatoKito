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
    kepada: "Kepada orang yang lebih tua/dituakan: orang tua, mamak, niniak mamak, guru, tetua.",
    ciri: "Merendah, hormat, banyak permisi. Pakai 'ambo' untuk diri sendiri dan panggilan hormat (Mak/Mamak/Uda/Uni/Pak/Buk).",
    logat: "ambo, ampun, mohon, buliah, Mak/Mamak/Uda/Uni, tarimo kasih, saketek, yo, ndak/indak, maaf",
    contoh: [
      "Ampun Mamak, buliah ambo batanyo saketek?",
      "Ampun Mamak, tarimo kasih banyak ateh patolongannyo. Ambo tarimo budi Mamak jo sanang hati.",
      "Mohon maaf Uda, ambo talabek tibo."
    ],
    hindari: ["waang/kau/ang ke yang lebih tua", "den/aden untuk diri sendiri saat mandaki", "menyuruh tanpa 'buliah'", "nada menantang/menyela"]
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
    hindari: ["menghina/merendahkan", "memaksa", "kasar menyakiti", "sombong/merasa paling benar"]
  },
  {
    name: "Kato Malereng",
    label: "Kato Malereng",
    kepada: "Kepada yang disegani karena hubungan adat/keluarga: sumando-mintuo, besan, ipar, penghulu, tamu terhormat.",
    ciri: "Berkias, halus, menjaga malu. Hindari menolak/menegur langsung; pakai 'wak ambo' dan ajakan rundiang.",
    logat: "wak ambo, Amak/Apak, mohon, badao, rundiang, indak/ndak, eloknyo, buliah kito, barangkali",
    contoh: [
      "Mohon Amak, buliah kito rundiang dulu jo sanak-sanak?",
      "Iyo Amak, rancak bana. Wak ambo cuma badao, eloknyo langkah kito ukua dulu.",
      "Indak wak ambo manolak, cuma eloknyo kito pikiaan basamo."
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
}

export interface Kosakata {
  kata: string;
  arti: string;
  kelas: "kata ganti" | "sapaan" | "kata kerja" | "kata sifat" | "partikel" | "ungkapan" | "kata benda";
  catatan: string;
  contoh?: string;
  cocokUntuk: KatoType[] | "umum";
}

export const SUMBER_RUJUKAN = [
  "Kamus Minangkabau-Indonesia (Balai Bahasa Provinsi Sumatera Barat, Kemendikbudristek)",
  "KBBI VI Daring (kosakata serapan/bersinggungan Minang)",
  "Kato Nan Ampek & petatah-petitih (rujukan adat LKAAM Sumbar / muatan lokal BAM)"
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
  { id: "p10", teks: "Alun takilek alah takalam.", arti: "Belum berkedip sudah tenggelam.", makna: "Menasihati dengan sangat halus agar yang dinasihati tidak tersinggung.", konteks: ["malereng", "nasihat", "halus", "sopan"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p11", teks: "Bulek aia dek pambuluah, bulek kato dek mufakat.", arti: "Bulat air karena pembuluh, bulat kata karena mufakat.", makna: "Keputusan yang baik lahir dari musyawarah/mufakat.", konteks: ["mandata", "musyawarah", "keluarga", "adat", "malereng"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p12", teks: "Nan elok dek awak, katuju dek urang.", arti: "Yang baik bagi kita, disukai pula oleh orang.", makna: "Pilihlah perkataan dan sikap yang baik agar diterima orang lain.", konteks: ["sopan", "mandata", "umum"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p13", teks: "Syarak mangato adat mamakai.", arti: "Syarak mengatakan, adat memakai/melaksanakan.", makna: "Adat Minangkabau berjalan selaras dengan ajaran agama (syarak).", konteks: ["adat", "nasihat", "umum"], rujukan: "Falsafah ABS-SBK (LKAAM)" },
  { id: "p14", teks: "Indak lapuak dek hujan, indak lakang dek paneh.", arti: "Tidak lapuk oleh hujan, tidak lekang oleh panas.", makna: "Nilai adat dan kebenaran yang baik tidak berubah oleh keadaan.", konteks: ["adat", "nasihat", "umum"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p15", teks: "Nasi alah manjadi bubua.", arti: "Nasi sudah menjadi bubur.", makna: "Sesuatu sudah terjadi/terlanjur; fokus pada perbaikan dengan bijak.", konteks: ["nasihat", "manurun", "mandata", "umum"], rujukan: "Ungkapan/pepatah umum" },
  { id: "p16", teks: "Bak manatiang minyak panuah.", arti: "Seperti menatang minyak penuh.", makna: "Menjaga sikap, amanah, dan tutur kata dengan sangat hati-hati.", konteks: ["mandaki", "malereng", "sopan", "nasihat"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p17", teks: "Maangkek batang tarandam.", arti: "Mengangkat batang terendam.", makna: "Berusaha memulihkan harkat, nama baik, atau persoalan keluarga dengan bijak.", konteks: ["keluarga", "mamak", "nasihat", "adat"], rujukan: "Adat Minangkabau (LKAAM/BAM)" },
  { id: "p18", teks: "Malu surang malu basamo.", arti: "Malu sendiri malu bersama.", makna: "Menjaga perilaku karena kehormatan atau aib menyangkut keluarga/kaum bersama.", konteks: ["keluarga", "nasihat", "manurun", "mandaki", "adat"], rujukan: "Adat Minangkabau (LKAAM/BAM)" },
  { id: "p19", teks: "Duduak samo randah, tagak samo tinggi.", arti: "Duduk sama rendah, berdiri sama tinggi.", makna: "Setara dalam martabat; saling menghargai tanpa merendahkan.", konteks: ["mandata", "musyawarah", "umum", "sopan"], rujukan: "Petatah-petitih umum Minangkabau" },
  { id: "p20", teks: "Jan manyakiti urang jo lidah.", arti: "Jangan menyakiti orang dengan lidah.", makna: "Jangan melukai orang lain lewat ucapan yang tajam atau kasar.", konteks: ["sopan", "mandata", "manurun", "umum", "nasihat"], rujukan: "Petatah-petitih umum Minangkabau" }
];

export const KOSAKATA: Kosakata[] = [
  // Kata ganti (diri/orang lain) - inti Kato Nan Ampek
  { kata: "ambo", arti: "saya (halus/merendah diri)", kelas: "kata ganti", catatan: "Dipakai saat Kato Mandaki/Malereng untuk merendah; aman untuk konteks hormat.", contoh: "Ampun Mamak, buliah ambo batanyo?", cocokUntuk: ["Kato Mandaki", "Kato Malereng"] },
  { kata: "awak", arti: "saya/aku (akrab) atau kita (tergantung konteks)", kelas: "kata ganti", catatan: "Umum untuk sesama/sehari-hari; hindari ke orang yang sangat dituakan saat resmi.", contoh: "Awak lah makan tadi.", cocokUntuk: ["Kato Mandata"] },
  { kata: "aden/den", arti: "saya (akrab)", kelas: "kata ganti", catatan: "Akrab untuk sebaya atau kepada yang lebih tua dalam suasana dekat; kurang tepat untuk mandaki sangat formal.", contoh: "Den lah sampai tadi.", cocokUntuk: ["Kato Mandata", "Kato Manurun"] },
  { kata: "kau", arti: "kamu (akrab/kasar tergantung nada)", kelas: "kata ganti", catatan: "Boleh ke sebaya akrab; JANGAN dipakai ke orang tua/mamak/mertua.", contoh: "Kau ka pai kama?", cocokUntuk: ["Kato Mandata"] },
  { kata: "ang", arti: "kamu (akrab, biasa untuk sebaya)", kelas: "kata ganti", catatan: "Sebaya/akrab; hindari ke yang dituakan.", contoh: "Ang lah makan?", cocokUntuk: ["Kato Mandata"] },
  { kata: "waang", arti: "kalian/kamu (kasar/kurang hormat bila ke dituakan)", kelas: "kata ganti", catatan: "Hindari ke orang tua/mamak/mertua; bisa terasa menantang.", contoh: "-", cocokUntuk: ["Kato Mandata"] },
  { kata: "wak ambo", arti: "saya (sangat merendah/halus, untuk malereng)", kelas: "kata ganti", catatan: "Khas Kato Malereng saat bicara dengan mertua/besan/penghulu.", contoh: "Wak ambo cuma badao saketek.", cocokUntuk: ["Kato Malereng"] },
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
  { kata: "rantau", arti: "perantauan/daerah luar kampung", kelas: "kata benda", catatan: "Budaya merantau bagian dari kehidupan Minang.", contoh: "Pai marantau manuntuik ilimu.", cocokUntuk: "umum" }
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
