import { KatoType } from "./knowledge";

export interface Scenario {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  lawanBicara: string;
  targetKato: KatoType;
  tingkat: "Mudah" | "Sedang" | "Sulit";
  situasi: string;
  tujuanBelajar: string;
  openingLine: string;
  openingTranslation: string;
  characterPersona: string;
  balasanBaik: string;
  balasanBuruk: string;
  maxTurns: number;
  suggestedResponses: string[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: "mamak-terimakasih",
    title: "Mangaucapkan Tarimo Kasih ka Mamak",
    subtitle: "Berterima kasih ke Mamak dengan Kato Mandaki yang merendah",
    icon: "🙏",
    lawanBicara: "Mamak (paman dari pihak ibu)",
    targetKato: "Kato Mandaki",
    tingkat: "Mudah",
    situasi:
      "Mamak baru saja membantu biaya sekolahmu. Sampaikan terima kasih dengan tutur yang sopan dan merendah. Ingat: pakai 'ambo', bukan 'den/awak'.",
    tujuanBelajar:
      "Mempraktikkan Kato Mandaki: sapaan Mamak/Mak, kata ganti 'ambo', ungkapan hormat 'ampun/tarimo kasih'.",
    openingLine:
      "Sanak, Mamak alah cubo patolong saketek untuak biaya sikola kau. Mudah-mudahan cukuik yo.",
    openingTranslation:
      "Nak, Mamak sudah coba bantu sedikit untuk biaya sekolahmu. Semoga cukup ya.",
    characterPersona:
      "Kamu adalah Mamak, paman dari pihak ibu yang baik hati. Kamu senang membantu kemenakan. Jika kemenakan berterima kasih dengan sopan (pakai 'ambo', sapaan hormat), kamu sangat tersentuh. Jika kemenakan pakai 'den'/'awak' atau bahasa kasar/campur gaul tidak sopan, kamu tegur halus agar belajar tutur yang elok.",
    balasanBaik:
      "Alhamdulillah, sanang hati Mamak mandanganyo. Elok bana tutur sanak, samoga ilimunyo baraka yo.",
    balasanBuruk:
      "Iyo, samo-samo Nak. Tapi lain kali cubo mangecek labiah elok jo Mamak yo, pakai 'ambo' bukan 'den'.",
    maxTurns: 1,
    suggestedResponses: [
      "Makasi ya Mak, utang budi den banyak.",
      "Ampun Mamak, tarimo kasih banyak ateh patolongannyo. Ambo tarimo budi Mamak jo sanang hati."
    ]
  },
  {
    id: "mamak-kuliah",
    title: "Mamintak Restu Ka Mamak",
    subtitle: "Menyampaikan niat merantau kuliah dengan tutur yang merendah",
    icon: "🎓",
    lawanBicara: "Mamak (paman dari pihak ibu)",
    targetKato: "Kato Mandaki",
    tingkat: "Sedang",
    situasi:
      "Kamu seorang kemenakan yang ingin merantau ke Padang untuk kuliah. Mamakmu ragu karena khawatir kamu jauh dari keluarga. Sampaikan niatmu dengan kato mandaki yang lemah lembut.",
    tujuanBelajar:
      "Mempraktikkan Kato Mandaki: sapaan Mamak, kata ganti 'ambo', 'buliah', dan nada meminta restu.",
    openingLine:
      "Sanak, Mamak danga-danga kau nio marantau ka Padang? Lai yakin bana jo pilihan tu?",
    openingTranslation:
      "Nak, Mamak dengar-dengar kamu mau merantau ke Padang? Yakin betul dengan pilihan itu?",
    characterPersona:
      "Kamu adalah Mamak, paman dari pihak ibu. Kamu sayang kemenakanmu tapi tegas. Bicara sehari-hari dengan logat Minang wajar. Jika kemenakan pakai 'waang/kau/aden' atau nada menantang, tegur halus. Jika sopan dan meminta restu, beri restu hangat.",
    balasanBaik:
      "Nah, baitu kamanakan. Mamak danga juo caro kau manyampaian. Restu Mamak ado, tapi jan lupo kabari Mamak yo.",
    balasanBuruk:
      "Sanak, cubo pikia baliak. Bukan Mamak nio manyangko, tapi caro batutur ka urang tuo paralu elok. Kato 'waang' tu jan dipakai ka Mamak.",
    maxTurns: 2,
    suggestedResponses: [
      "Ampun Mamak, buliah ambo manuntuik ilimu ka Padang? Alah ambo pikia masak-masak, buliah ambo maharok restu Mamak?",
      "Mohon Mamak, ambo ndak nio malawan. Ambo cuma nio mancari ilimu supayo bisa mambanggakan kaluarga."
    ]
  },
  {
    id: "kawan-rencana",
    title: "Maajak Kawan Bakarajo Basamo",
    subtitle: "Mengajak teman mengerjakan tugas dengan kato mandata",
    icon: "🤝",
    lawanBicara: "Kawan sabaya (teman sekelas)",
    targetKato: "Kato Mandata",
    tingkat: "Mudah",
    situasi:
      "Kamu dan teman sekelasmu harus mengerjakan tugas presentasi adat Minangkabau. Temanmu terlihat santai dan belum mulai. Ajak dia berdiskusi dengan kato mandata yang akrab tapi tidak merendahkan.",
    tujuanBelajar:
      "Mempraktikkan Kato Mandata: akrab, setara, 'yoklah', tanpa mengejek atau memaksa.",
    openingLine:
      "Eh, tugas presentasi adaik tu lai lamo lai, sanang. Malam ko kito main game dulu se lah.",
    openingTranslation:
      "Eh, tugas presentasi adat itu masih lama kok, santai. Malam ini kita main game dulu saja lah.",
    characterPersona:
      "Kamu adalah kawan sebaya yang santai dan suka menunda. Akrab, pakai 'aden', 'ang', 'yoklah'. Jika diajak setara dan ramah, kamu mau kerja sama. Jika diejek atau disuruh kasar, kamu makin malas.",
    balasanBaik:
      "Nah, baitu sanak. Yoklah kito karajoan dulu, abih tu kito santai. Adia bana idemu.",
    balasanBuruk:
      "Eh, sabar dulu sanak. Kau mangecek co urang manyuruah sajo. Kito kawan, elok-elok juo yo.",
    maxTurns: 2,
    suggestedResponses: [
      "Bana juo kau, tapi tugasnyo lah mepet yo. Yoklah kito bagi-bagi dulu, abih tu baru main.",
      "Sanak, jan lamo-lamo lai. Bia kito salasaian dulu, supayo sanang hati kito."
    ]
  },
  {
    id: "sumando-mintuo",
    title: "Barundiang Jo Mintuo (Malereng)",
    subtitle: "Menyampaikan pendapat beda kepada mertua lewat kiasan halus",
    icon: "🏡",
    lawanBicara: "Mintuo (mertua)",
    targetKato: "Kato Malereng",
    tingkat: "Sulit",
    situasi:
      "Kamu sebagai sumando diminta mertua mengadakan acara besar, tapi dana keluarga sedang terbatas. Sampaikan pendapatmu dengan kato malereng: berkias, menjaga malu, tidak menolak terang-terangan.",
    tujuanBelajar:
      "Mempraktikkan Kato Malereng: kata ganti 'ambo', kiasan, ajakan rundiang, tidak mempermalukan mertua.",
    openingLine:
      "Nak, bulan depan eloknyo kito adoan acara gadang di rumah ko. Bia rami sarupo acara niniak dulu.",
    openingTranslation:
      "Nak, bulan depan sebaiknya kita adakan acara besar di rumah ini. Biar ramai seperti acara niniak dulu.",
    characterPersona:
      "Kamu adalah mertua yang dihormati. Kamu punya keinginan kuat tapi bisa menerima masukan jika disampaikan sangat halus dan menjaga muka. Jika ditolak langsung/kasar, kamu tersinggung. Jika disampaikan dengan malereng, kamu menghargai.",
    balasanBaik:
      "Iyo, ambo danga. Kato kau tu ado raso jo paresonyo. Elok kito rundiang baliak jo sanak-sanak.",
    balasanBuruk:
      "Hmm, kau mangecek langsuang bana. Indak elok rasonyo di hati ambo. Cubo pikia baliak caro manyampaiannyo.",
    maxTurns: 2,
    suggestedResponses: [
      "Mohon Amak, niaik Amak rancak bana. Ambo cuma badoa, buliah kito rundiang dulu bia langkah kito pas.",
      "Iyo Amak, ambo satuju niaik elok tu. Cuma eloknyo kito ukua dulu kamampuan kito basamo."
    ]
  },
  {
    id: "minta-maaf-janji",
    title: "Mamintak Maaf ka Urang Tuo",
    subtitle: "Mengakui kesalahan tanpa mencari alasan",
    icon: "🌿",
    lawanBicara: "Urang tuo (orang tua)",
    targetKato: "Kato Mandaki",
    tingkat: "Mudah",
    situasi: "Kamu terlambat pulang dan lupa memberi kabar. Orang tuamu khawatir. Akui kesalahan dan sampaikan permintaan maaf dengan hormat.",
    tujuanBelajar: "Meminta maaf, mengakui dampak tindakan, dan menyampaikan komitmen memperbaiki keadaan.",
    openingLine: "Nak, tadi kami cemas karena waang pulang lambek dan indak maagiah kaba. Apo nan tajadi?",
    openingTranslation: "Nak, tadi kami cemas karena kamu pulang terlambat dan tidak memberi kabar. Apa yang terjadi?",
    characterPersona: "Kamu adalah orang tua yang khawatir, bukan ingin memarahi. Tanggapi dengan hangat jika anak mengakui kesalahan dan berjanji memberi kabar. Jika ia menyalahkan orang lain atau meremehkan kekhawatiranmu, jelaskan perasaanmu dengan tenang.",
    balasanBaik: "Tarimo kasih alah mangaku, Nak. Lain kali maagiah kaba dulu yo, bia kami indak cameh.",
    balasanBuruk: "Kami bukan marah, Nak. Kami cuma cameh. Tolong pahami itu dan maagiah kaba kalau pulang lambek.",
    maxTurns: 2,
    suggestedResponses: [
      "Ampun, Mak. Ambo salah alah pulang lambek tanpa maagiah kaba. Maaf lah mambuek Mak cameh.",
      "Ambo alah sampai jo salamaik. Lain kali ambo kabari dulu kalau ado kamalangan di jalan."
    ]
  },
  {
    id: "tolak-ajakan-kawan",
    title: "Manulak Ajakan Kawan",
    subtitle: "Menolak ajakan dengan jelas tanpa merusak hubungan",
    icon: "🤝",
    lawanBicara: "Kawan sabaya",
    targetKato: "Kato Mandata",
    tingkat: "Mudah",
    situasi: "Kawan mengajak pergi saat kamu perlu belajar untuk ujian. Tolak dengan jujur, tetap ramah, dan bila cocok tawarkan waktu lain.",
    tujuanBelajar: "Menyampaikan batas dan alasan secara singkat tanpa mengejek atau berbohong.",
    openingLine: "Sanak, malam ko pai jalan samo kami yo. Lah lamo kito ndak kumpua.",
    openingTranslation: "Teman, malam ini ikut pergi bersama kami ya. Sudah lama kita tidak berkumpul.",
    characterPersona: "Kamu adalah teman sebaya yang antusias mengajak pergi. Jika teman menolak dengan ramah dan memberi alasan yang jelas, terima dan ajak di waktu lain. Jika dia merendahkan ajakanmu, tunjukkan bahwa kamu kurang nyaman.",
    balasanBaik: "Iyo, fokus baraja dulu. Nanti kalau alah salasai, kabari kami yo.",
    balasanBuruk: "Indak apo-apo, tapi sampaikan elok-elok yo. Kami cuma nio maajak basamo.",
    maxTurns: 2,
    suggestedResponses: [
      "Tarimo kasih lah maajak. Malam ko ambo fokus baraja dulu, tapi akhir minggu kito pai samo-samo yo.",
      "Maaf sanak, ambo ndak bisa ikut malam ko. Ujian lah dakek, bisuak kito rundiang baliak."
    ]
  },
  {
    id: "beda-pendapat-guru",
    title: "Manyampaikan Beda Pandapek ka Guru",
    subtitle: "Bertanya dan memberi alasan dengan santun",
    icon: "📚",
    lawanBicara: "Guru / tetua",
    targetKato: "Kato Mandaki",
    tingkat: "Sedang",
    situasi: "Kamu kurang memahami keputusan kelompok dan punya usul berbeda. Minta izin menyampaikan alasan tanpa menyela atau menyalahkan guru.",
    tujuanBelajar: "Memakai sapaan hormat, meminta izin, dan menyampaikan alasan dengan tenang.",
    openingLine: "Baik, tugas kelompok kito pakai cara nan lah dibahas tadi. Apo ado nan alun jaleh?",
    openingTranslation: "Baik, tugas kelompok kita pakai cara yang sudah dibahas tadi. Apakah ada yang belum jelas?",
    characterPersona: "Kamu adalah guru yang terbuka terhadap pertanyaan. Hargai pendapat berbeda jika disampaikan dengan izin dan alasan. Jika murid menyela atau menuduh, minta ia menjelaskan dengan lebih santun.",
    balasanBaik: "Iyo, silakan sampaikan alasanmu. Bagus kalau kito bahas dulu supayo keputusan kelompok labiah jaleh.",
    balasanBuruk: "Cubo sampaikan alasanmu tanpa manyalahkan dulu, yo. Biar kito pahami maksudnyo basamo.",
    maxTurns: 2,
    suggestedResponses: [
      "Mohon izin, Pak/Bu. Ambo ado usul lain, buliah ambo jalehkan alasannyo saketek?",
      "Ambo paham cara nan tadi. Namun, buliah kito bandingkan jo usul iko supayo hasilnyo labiah rancak?"
    ]
  },
  {
    id: "menenangkan-adik",
    title: "Manenangkan Adiak",
    subtitle: "Menegur dengan lembut tanpa mempermalukan",
    icon: "💛",
    lawanBicara: "Adik / kemenakan",
    targetKato: "Kato Manurun",
    tingkat: "Sedang",
    situasi: "Adik merusak barang yang kamu pinjamkan lalu takut dimarahi. Tanyakan keadaannya, jelaskan akibatnya, dan ajak mencari solusi tanpa membentak.",
    tujuanBelajar: "Membimbing yang lebih muda dengan jelas, sabar, dan tetap menjaga batas.",
    openingLine: "Kak, maaf yo. Barang nan Kak pinjamkan tadi jatuh dan rusak. Ambo takuik Kak marah.",
    openingTranslation: "Kak, maaf ya. Barang yang Kakak pinjamkan tadi jatuh dan rusak. Aku takut Kakak marah.",
    characterPersona: "Kamu adalah adik yang takut karena tidak sengaja merusakkan barang. Jika kakak menenangkan tetapi membahas tanggung jawab, jelaskan kejadian dengan jujur. Jika dibentak atau dihina, kamu makin takut dan sulit menjelaskan.",
    balasanBaik: "Tarimo kasih alah ndak mambentak. Ambo indak sengajo; buliah ambo bantu mancari caro mamparabaikinyo?",
    balasanBuruk: "Ambo jadi takuik mangecek. Ambo ndak sengajo, Kak.",
    maxTurns: 2,
    suggestedResponses: [
      "Indak apo-apo, Adiak. Kakak ndak nio mambentak. Cobo caritoan apo nan tajadi, kito cari solusi basamo.",
      "Kakak agak kecewa karano barang tu rusak, tapi Kakak tau Adiak indak sengajo. Buliah kito cari cara mamparabaikinyo."
    ]
  }
];

export function getScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}

