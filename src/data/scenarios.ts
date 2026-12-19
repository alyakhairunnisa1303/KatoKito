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
<<<<<<< HEAD
    id: "mamak-kuliah",
    title: "Mamintak Restu Ka Mamak",
    subtitle: "Menyampaikan niat merantau kuliah dengan tutur yang merendah",
    icon: "🧑",
=======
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
>>>>>>> master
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
<<<<<<< HEAD
    maxTurns: 3,
=======
    maxTurns: 2,
>>>>>>> master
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
<<<<<<< HEAD
    maxTurns: 3,
=======
    maxTurns: 2,
>>>>>>> master
    suggestedResponses: [
      "Bana juo kau, tapi tugasnyo lah mepet yo. Yoklah kito bagi-bagi dulu, abih tu baru main.",
      "Sanak, jan lamo-lamo lai. Bia kito salasaian dulu, supayo sanang hati kito."
    ]
  },
  {
<<<<<<< HEAD
    id: "adik-nasihat",
    title: "Manasehati Adiak",
    subtitle: "Mengingatkan adik agar tidak kasar bicara di rumah",
    icon: "🫶",
    lawanBicara: "Adiak (adik lebih muda)",
    targetKato: "Kato Manurun",
    tingkat: "Sedang",
    situasi:
      "Adikmu baru pulang sekolah dan bicara kasar kepada Amak karena kesal. Kamu sebagai kakak harus menasihati dengan kato manurun yang lembut, bukan membentak.",
    tujuanBelajar:
      "Mempraktikkan Kato Manurun: 'Dik/Nak', 'cubo', 'jan', nada menyayangi dan membimbing.",
    openingLine:
      "Uni, denai malas disuruah-suruah taruih! Bia se denai!",
    openingTranslation:
      "Kak, aku malas disuruh-suruh terus! Biarkan saja aku!",
    characterPersona:
      "Kamu adalah adik yang sedang kesal dan bicara agak kasar. Sebenarnya baik tapi emosi. Jika dinasihati lembut, kamu luluh dan minta maaf. Jika dibentak, kamu makin keras kepala.",
    balasanBaik:
      "Iyo Uni... denai minta maaf jo Amak tadi. Denai capek se, tapi ndak patuik mangecek kareh.",
    balasanBuruk:
      "Eh, Uni ko manyuruah taruih! Kau marah-marah juo, denai tambah males.",
    maxTurns: 3,
    suggestedResponses: [
      "Dik, uni tau kau capek habih sikola. Tapi cubo mangecek elok-elok jo Amak yo. Uni sayang kau.",
      "Nak, jan kareh-kareh jo Amak. Kau bisa baok pikiran elok-elok, jan jo nada tinggi."
    ]
  },
  {
    id: "sumando-mintuo",
    title: "Barundiang Jo Mintuo (Malereang)",
    subtitle: "Menyampaikan pendapat beda kepada mertua lewat kiasan halus",
    icon: "🏠",
    lawanBicara: "Mintuo (mertua)",
    targetKato: "Kato Malereang",
    tingkat: "Sulit",
    situasi:
      "Kamu sebagai sumando diminta mertua mengadakan acara besar, tapi dana keluarga sedang terbatas. Sampaikan pendapatmu dengan kato malereang: berkias, menjaga malu, tidak menolak terang-terangan.",
    tujuanBelajar:
      "Mempraktikkan Kato Malereang: 'wak ambo', kiasan, ajakan rundiang, tidak mempermalukan mertua.",
=======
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
      "Mempraktikkan Kato Malereng: 'wak ambo', kiasan, ajakan rundiang, tidak mempermalukan mertua.",
>>>>>>> master
    openingLine:
      "Nak, bulan depan eloknyo kito adoan acara gadang di rumah ko. Bia rami sarupo acara niniak dulu.",
    openingTranslation:
      "Nak, bulan depan sebaiknya kita adakan acara besar di rumah ini. Biar ramai seperti acara niniak dulu.",
    characterPersona:
<<<<<<< HEAD
      "Kamu adalah mertua yang dihormati. Kamu punya keinginan kuat tapi bisa menerima masukan jika disampaikan sangat halus dan menjaga muka. Jika ditolak langsung/kasar, kamu tersinggung. Jika disampaikan dengan malereang, kamu menghargai.",
=======
      "Kamu adalah mertua yang dihormati. Kamu punya keinginan kuat tapi bisa menerima masukan jika disampaikan sangat halus dan menjaga muka. Jika ditolak langsung/kasar, kamu tersinggung. Jika disampaikan dengan malereng, kamu menghargai.",
>>>>>>> master
    balasanBaik:
      "Iyo, wak ambo danga. Kato kau tu ado raso jo paresonyo. Elok kito rundiang baliak jo sanak-sanak.",
    balasanBuruk:
      "Hmm, kau mangecek langsuang bana. Indak elok rasonyo di hati wak ambo. Cubo pikia baliak caro manyampaiannyo.",
<<<<<<< HEAD
    maxTurns: 3,
    suggestedResponses: [
      "Mohon Amak, niaik Amak rancak bana. Wak ambo cuma badao, buliah kito rundiang dulu bia langkah kito pas.",
=======
    maxTurns: 2,
    suggestedResponses: [
      "Mohon Amak, niaik Amak rancak bana. Wak ambo cuma badao, buliah kito rundingan dulu bia langkah kito pas.",
>>>>>>> master
      "Iyo Amak, wak ambo satuju niaik elok tu. Cuma eloknyo kito ukua dulu kamampuan kito basamo."
    ]
  }
];

export function getScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
<<<<<<< HEAD
=======

>>>>>>> master
