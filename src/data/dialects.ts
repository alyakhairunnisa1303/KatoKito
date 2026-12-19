export const MINANG_DIALECT_REVIEW = {
  label: "Ragam Minangkabau umum",
  status: "Belum divalidasi penutur setempat",
  note: "Ejaan dan pilihan kata dapat berbeda menurut daerah. Respons aplikasi saat ini memakai ragam umum dan contoh Minang di dalam kurasi; bentuk yang belum ditinjau penutur tidak dianggap berlaku untuk semua daerah.",
  inventories: [
    {
      label: "Kamus Minangkabau–Indonesia (1985)",
      varieties: ["Agam", "Lima Puluh Kota", "Pariaman", "Tanah Datar", "Pesisir Selatan", "Solok"],
      url: "https://repositori.kemendikdasmen.go.id/2947/1/Kamus%20Minangkabau%20-%20Indonesia%20-%20335h.pdf#page=11"
    },
    {
      label: "Pemetaan Badan Bahasa untuk Sumatera Barat",
      varieties: ["Pasaman", "Agam–Tanah Datar", "Lima Puluh Kota", "Koto Baru", "Pancung Soal"],
      url: "https://repositori.kemendikdasmen.go.id/22833/1/Analisis%20Kekayaan%20dan%20Keragaman%20Budaya%20Provinsi%20Sumatera%20Barat.pdf#page=71"
    }
  ],
  speakerReview: {
    status: "menunggu penutur",
    fields: ["daerah tutur", "ungkapan", "bentuk yang lebih alami", "situasi/lawan bicara", "catatan makna", "nama/inisial peninjau (opsional)"]
  }
} as const;

export const SOURCE_KATO_NAN_AMPEK = {
  label: "Integrasi Nasional: Suatu Pendekatan Budaya Daerah Sumatera Barat",
  url: "https://repositori.kemendikdasmen.go.id/29764/1/INTEGRASI%20NASIONAL%20SUATU%20PENDEKATAN%20BUDAYA%20SUMBAR.pdf#page=72"
} as const;

export const SOURCE_KAMUS_MINANG = {
  label: "Kamus Minangkabau–Indonesia (Badan Bahasa, 1985)",
  url: "https://repositori.kemendikdasmen.go.id/2947/1/Kamus%20Minangkabau%20-%20Indonesia%20-%20335h.pdf"
} as const;
