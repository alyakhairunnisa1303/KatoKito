Berikut adalah Product Requirements Document (PRD) Final yang sudah lengkap, terstruktur, dan siap langsung dijadikan panduan eksekusi tim selama Tekinfo Hackathon 2026 (19–20 Desember 2026 di Telkom AI Center Padang).
Dokumen ini mengunci seluruh keputusan kita sebelumnya: identitas produk KatoKito untuk belajar bahasa Minang & etika tutur, pemenuhan Pasal 2, arsitektur 3+1 Mode, validasi kamus Balai Bahasa Sumbar & LKAAM, hingga kontrak JSON dan skenario live demo.
Product Requirements Document (PRD) — FINAL v1.0
KatoKito (Asisten Etika Tutur, Belajar Bahasa Minang & Bedah Pituah)
| Atribut | Detail |
|---|---|
| Kompetisi | Tekinfo Hackathon 2026 (24 Jam — 19–20 Desember 2026, Telkom AI Center Padang) |
| Kesesuaian Tema (Pasal 2) | Inovasi Kecerdasan Buatan untuk Meningkatkan Literasi dan Pelestarian Budaya Minangkabau. Budaya Minangkabau menjadi algoritma & fungsi inti produk, bukan sekadar dekorasi visual. |
| Platform | Web App Responsif (Mobile-First, Next.js / React + Tailwind CSS) |
| Target Pengguna | Generasi muda Minang, pelajar SMP–SMA (jalur Mapel Keminangkabauan), mahasiswa, dan perantau |
| Tech Stack | Frontend Web + localStorage (tanpa login/DB) + Web Speech API (STT/TTS) + LLM API (Gemini Flash, Structured JSON Output) + Local knowledge_base.json |
| Rujukan Data Budaya | Kamus Minangkabau–Indonesia (Balai Bahasa Sumbar), pedoman Kato Nan Ampek & petatah-petitih (LKAAM Sumbar) |
1. Latar Belakang & Rumusan Masalah
 * Urgensi (Why Now): Bahasa Minangkabau dan tradisi lisan menghadapi ancaman pergeseran bahasa di perkotaan dan dominasi bahasa gaul digital. Menurut para ahli budaya & UNESCO, bahasa adalah wadah utama seluruh unsur budaya—hilang bahasa, hilang pula petatah-petitih, etika, dan filosofi di dalamnya.
 * Akar Masalah (User Pain Point):
   * Kebingungan Bertutur (Output): Anak muda sering berada di momen canggung (berterima kasih, meminta maaf, menolak halus, berpendapat ke Mamak/tetua) tetapi takut salah (language anxiety) dan tidak punya ruang aman untuk bertanya.
   * Kebingungan Memahami (Input): Generasi muda sering tidak memahami makna tersirat dari petatah-petitih atau kiasan halus (kato malereang).
   * Terputusnya Transmisi Adat: Berkurangnya interaksi bimbingan mamak ke kemenakan di keluarga modern.
 * Jalur Solusi & Distribusi: KatoKito hadir sebagai "Kawan Baraja & Mamak Digital" dua arah untuk kebutuhan komunikasi harian sekaligus menjadi media praktik interaktif bagi Mata Pelajaran Keminangkabauan (eks-BAM) di sekolah Sumbar.
2. Tujuan Produk & Metrik Keberhasilan
 * Untuk Pengguna: Mampu menemukan kalimat Minang yang sopan secara instan, memahami arti kosakata dan kiasan, serta melatih ketepatan Kato Nan Ampek.
 * Untuk Hackathon (Target Kemenangan):
   * Latensi respons AI di bawah 3 detik.
   * Berjalan 100% di browser tanpa perlu instalasi dan tanpa login (zero friction).
   * Mampu menunjukkan perubahan skor terukur (0–100) dan koreksi visual (Diff-Checker) secara real-time saat live demo.
3. Arsitektur 3+1 Mode & User Flow
[Beranda KatoKito — Langsung Pakai Tanpa Login]
   ├── TAB 1: "Tanyo Momen" (Utilitas Instan — Default saat dibuka)
   │     → Input situasi nyata + Lawan Bicara + Saluran (Chat WA / Lisan / Adat)
   │     → Output: 2 Opsi Kalimat (Ringkas & Halus) + Arti + Badge Kato Nan Ampek
   │               + Kata kunci bisa diklik (Contextual Gloss)
   │               + Tombol "Salin", "Dengarkan (TTS)", "Simpan ke Saku Adat"
   │               + Tombol "Latih Ucapkan Ini" ──────────────────────────┐
   │                                                                     ▼
   ├── TAB 2: "Latihan / Roleplay" (Active Evaluator & Gamifikasi)
   │     → Jawab via Suara (Mic/STT) atau Teks (Fallback)
   │     → Output: Skor Raso jo Pareso (0-100) + 3-Axis Breakdown
   │               + Cultural Diff-Checker (Merah → Hijau) + TTS Contoh
   │
   ├── TAB 3: "Bedah Pituah" (Literasi Reseptif / Decode Kiasan)
   │     → Tempel pesan WA dari orang tua atau petatah-petitih yang didengar
   │     → Output: Arti Harfiah + Makna Tersirat + Nuansa Adab + Saran Respons
   │
   └── DRAWER: "Saku Adat" (localStorage — Retensi & Belajar Bahasa)
         → Koleksi kalimat & kosakata tersimpan + Bar penguasaan Kato Nan Ampek

4. Spesifikasi Fitur Lengkap (MVP 24 Jam)
| Kode | Nama Fitur | Deskripsi Fungsional | Prioritas |
|---|---|---|---|
| F-01 | Form "Tanyo Momen" + 3 Chip Cepat | Input bebas situasi pengguna. Chip pintasan: Berterima kasih ke Mamak, Minta maaf ke orang tua, Menolak halus ajakan. Pilihan Lawan Bicara (Mamak/Ortu, Sebaya, Adik, Tetua/Penghulu) dan Saluran (Chat WA, Lisan, Acara Adat). | P0 (Wajib) |
| F-02 | Generator Solusi + Contextual Gloss | Menghasilkan 2 opsi kalimat Minang (Ringkas untuk WA & Halus untuk Lisan), terjemahan Indonesia, Badge Kato Nan Ampek, serta kata kunci interaktif (diklik muncul tooltip arti dari rujukan Balai Bahasa & etika pakainya). | P0 (Wajib) |
| F-03 | Quick Actions (Salin & TTS) | Tombol 1-klik Salin (Copy) ke clipboard dan tombol Dengarkan (TTS) untuk melatih pelafalan lisan. | P0 (Wajib) |
| F-04 | Cultural Evaluator & Diff-Checker | Menilai kalimat buatan pengguna sendiri (suara/teks). Menampilkan Skor Raso jo Pareso (0–100), 3 bar indikator (Etika Posisi, Kehalusan Diksi, Relevansi Filosofi), dan sorotan kata salah (stabilo merah) → perbaikan (stabilo hijau). | P0 (Wajib) |
| F-05 | Dual-Input Roleplay Engine | Percakapan 3 giliran dengan karakter AI. Input Mikrofon (Web Speech API STT) dengan animasi waveform + Input Teks berdampingan sebagai safety net jika panggung bising. | P0 (Wajib) |
| F-06 | Mode "Bedah Pituah" | Menerima input kalimat kiasan/petatah-petitih/chat dari tetua, lalu mengurai arti harfiah, makna tersirat, nuansa emosi (nasihat/teguran halus), dan saran respons sopan. | P1 (Penting) |
| F-07 | Mini-RAG knowledge_base.json | Dataset lokal terkurasi (50–100 kosakata kunci dari Kamus Minangkabau–Indonesia Balai Bahasa Sumbar + 15–20 petatah-petitih LKAAM) yang disuntikkan ke system prompt untuk mencegah halusinasi AI. | P1 (Penting) |
| F-08 | Saku Adat (localStorage) | Menyimpan kosakata & kalimat favorit pengguna langsung di browser + progres penguasaan 4 tingkat Kato Nan Ampek (Mandaki, Mandata, Manurun, Malereang). | P2 (Bonus) |
> Out-of-Scope (Hanya Masuk Slide Roadmap Pitch Deck): Login/register, database cloud, dashboard guru Mapel Keminangkabauan (eks-BAM), dan Multi-Dialek Luhak (Agam, Tanah Datar, Limapuluh Kota).
> 
5. Kontrak API & Skema JSON Output (Backend)
Seluruh endpoint wajib menggunakan Structured JSON Output dan Mini-RAG (menyuntikkan aturan dari knowledge_base.json).
A. POST /api/tanyo-momen
{
  "target_kato": "Kato Mandaki",
  "alasan_kato": "Lawan bicara adalah Mamak (dituakan dalam kaum), wajib merendah dan penuh hormat.",
  "opsi_kalimat": [
    {
      "tipe": "Ringkas (Chat WA)",
      "teks_minang": "Tarimo kasih banyak yo Mak atas bantuan Mamak ka ambo.",
      "arti_indonesia": "Terima kasih banyak ya Mak atas bantuan Mamak kepada saya."
    },
    {
      "tipe": "Halus (Lisan)",
      "teks_minang": "Ampun Mak, sabalun jo sasudahnyo ambo ucapkan tarimo kasih nan indak tahinggo...",
      "arti_indonesia": "Mohon maaf Mak, sebelumnya dan sesudahnya saya ucapkan terima kasih tak terhingga..."
    }
  ],
  "kosakata_kunci": [
    { "kata": "ambo", "arti": "saya (halus/merendah)", "catatan": "Gunakan untuk Kato Mandaki, ganti 'den' atau 'awak'." }
  ],
  "petatah_petitih": {
    "teks": "Budi baik dibaleh budi, kok indak tabaleh di dunia di akhirat mananti.",
    "makna": "Menghargai kebaikan orang lain adalah inti budi bahaso."
  }
}

B. POST /api/evaluate
{
  "kato_terdeteksi": "Mandata",
  "target_kato": "Mandaki",
  "status_etika": "Kurang Tepat",
  "skor_total": 45,
  "breakdown_skor": {
    "etika_posisi": 30,
    "kehalusan_diksi": 45,
    "relevansi_filosofi": 60
  },
  "diff_checker": [
    {
      "kata_salah": "den",
      "saran_benar": "ambo",
      "alasan": "Gunakan 'ambo' untuk merendahkan diri saat berbicara dengan Mamak."
    }
  ],
  "saran_kalimat_minang": "Tarimo kasih banyak yo Mak atas bantuan Mamak ka ambo.",
  "balasan_karakter": "Sama-sama kamanakan, elok-eloklah di jalan."
}

C. POST /api/bedah-pituah
{
  "ungkapan_asli": "Anak dipangku kamanakan dibimbiang",
  "arti_harfiah": "Anak sendiri dipangku, kemenakan dibimbing.",
  "makna_tersirat": "Tanggung jawab laki-laki Minang (Mamak) tidak hanya kepada anak kandung, tetapi juga membimbing kemenakan dari pihak ibu.",
  "nuansa": "Nasihat / Pengingat Tanggung Jawab",
  "saran_respons": "InshaAllah Mak, pituah Mamak akan ambo pacik taguah."
}

6. Desain UI/UX & Persyaratan Non-Fungsional
 * Gaya Visual (Warm Minimalist Cultural Tech):
   * Latar Utama: Warm Ivory (#FAF8F5)
   * Warna Utama: Marawa Maroon (#7A1C1C)
   * Aksen Budaya: Songket Gold (#D4A017)
   * Teks Utama: Charcoal (#1E1E1E)
   * Tipografi: Plus Jakarta Sans (UI, skor, tombol) + Lora (khusus petatah-petitih).
 * Anti-Halusinasi & Etika Budaya: Cantumkan disclaimer kecil di footer aplikasi: "KatoKito adalah kawan baraja sebelum turun ke medan nan bapaneh. Validasi adat tertinggi tetap pada Niniak Mamak & LKAAM."
 * Keandalan Panggung Demo: Jika STT gagal menangkap suara dalam 5 detik, otomatis fokus ke kolom input teks tanpa memunculkan error popup.
7. Rencana Pembagian Tugas & Skenario Live Demo 3 Menit
Pembagian Kerja Tim (24 Jam)
 * Frontend / UI: Bangun layout 3 tab + drawer Saku Adat, komponen Diff-Checker, Contextual Gloss tooltip, dan integrasi Web Speech API (STT/TTS).
 * Backend / AI: Buat 3 endpoint (/tanyo-momen, /evaluate, /bedah-pituah), susun knowledge_base.json (50–100 kosakata + 15–20 petatah-petitih), dan kunci stabilitas JSON output.
 * Pitch & QA: Susun pitch deck 5 slide (Urgensi Bahasa + UNESCO/Balai Bahasa, Pembanding Jepang Keigo & Selandia Baru Te Reo Māori, Arsitektur AI, Kepatuhan Pasal 2, Roadmap Sekolah & Multi-Dialek Luhak).
Alur Live Demo 3 Menit
 * Menit 1 — Tanyo Momen & Contextual Gloss: Klik chip "Terima kasih ke Mamak" → Saluran "Chat WA" → Tunjukkan 2 opsi kalimat Kato Mandaki, klik kata ambo untuk lihat arti & etika, lalu putar suara TTS.
 * Menit 2 — Latihan / Diff-Checker: Sengaja ucapkan/ketik kalimat kurang santun ("Makasi ya Mak, utang budi den") → Tunjukkan skor turun ke 45/100 dan Diff-Checker menandai den (merah) → ambo (hijau). Ulangi dengan saran AI → skor melonjak ke 94/100.
 * Menit 3 — Bedah Pituah & Penutup: Tempel 1 kiasan Minang → AI membedah makna tersirat & nuansanya. Tutup dengan penegasan: "Sesuai Pasal 2 Ayat 3, budaya Minangkabau di KatoKito bukan dekorasi visual, melainkan algoritma solusi utama untuk menjaga bahasa dan etika tutur kita."
Dokumen PRD final ini sudah lengkap dari masalah sampai teknis. Selamat mengeksekusi—semoga KatoKito pulang membawa juara!