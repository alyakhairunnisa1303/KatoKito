# PRD — KatoKito v4.1 (Final Implemented Master)

**_asisten etika tutur, bedah pituah, dan simulator kato nan ampek_**

| Atribut | Detail |
|---|---|
| Versi | 4.1.0 — diselaraskan dengan implementasi akhir |
| Tanggal | 18 Desember 2026 |
| Kompetisi | Tekinfo Hackathon 2026, 24 jam, 19–20 Desember 2026, Telkom AI Center Padang |
| Tema | Inovasi AI untuk literasi dan pelestarian budaya Minangkabau sebagai solusi komunikasi nyata |
| Platform | Web app responsif, mobile-first |
| Stack | Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, localStorage, Web Speech API, Gemini Flash Structured JSON, knowledge base kurasi lokal |
| Status | Implementasi MVP selesai; build, lint, dan typecheck lulus |

---

## 1. Ringkasan Eksekutif

KatoKito adalah “Mamak Digital” dua arah: membantu generasi muda Minang **meracik ucapan sopan** sesuai Kato Nan Ampek, **membedah makna pituah/petatah-petitih**, dan **melatih etika tutur** lewat simulasi percakapan sebelum dipraktikkan di kehidupan nyata.

Nilai inti: budaya bukan sekadar hiasan visual. Aturan Kato Nan Ampek dan petatah-petitih kurasi menjadi **algoritma solusi inti** yang disuntikkan ke prompt AI, divalidasi keluarannya, dan ditampilkan secara transparan kepada pengguna melalui panel **Dapur AI**.

---

## 2. Masalah dan Urgensi

### 2.1 Why Now

Bahasa Minangkabau dan tradisi lisan tergerus oleh pergeseran bahasa di perkotaan dan dominasi bahasa gaul digital. Generasi muda memahami budaya secara pasif, tetapi sering kebingungan saat harus mempraktikkannya dalam komunikasi sehari-hari.

### 2.2 Pain Points

| Jenis | Masalah Pengguna | Contoh Momen |
|---|---|---|
| Output | Tahu situasi, tapi tidak tahu kalimat Minang yang sopan | Berterima kasih ke Mamak, minta maaf ke orang tua, menolak halus, berpendapat ke tetua |
| Input | Tidak memahami makna tersirat petatah/petitih atau sindiran halus | Pesan WA orang tua berisi kiasan; pituah Mamak yang tidak dipahami |
| Latih | Takut salah diksi saat berbicara langsung | Ingin mencoba tutur Minang tanpa risiko tersinggung |

### 2.3 Solusi

KatoKito menyediakan satu alur tanpa login:

- **Tanyo Momen**: utilitas instan untuk membuat 2 opsi kalimat.
- **Latihan / Roleplay**: evaluator aktif dengan skor, diff-checker, dan balasan karakter.
- **Bedah Pituah**: penerjemah makna tersirat + saran respons sopan.
- **Saku Adat**: retensi lokal berupa kalimat, kosakata, dan progres penguasaan Kato.

---

## 3. Target Pengguna

| Segmen | Kebutuhan |
|---|---|
| Generasi muda Minang | Meracik tutur sopan untuk WA dan percakapan keluarga |
| Pelajar SMP/SMA jalur Mapel Keminangkabauan | Media belajar Kato Nan Ampek dan Raso jo Pareso |
| Perantau | Memahami adab bertutur saat kembali ke kampung atau berkomunikasi dengan keluarga |

---

## 4. Prinsip Produk

1. **Budaya sebagai algoritma, bukan dekorasi.** Seluruh output AI bersumber dari aturan kurasi.
2. **Tanpa login, tanpa database.** Pengguna langsung pakai aplikasi; data tersimpan di browser.
3. **AI terlihat bekerja.** Setiap permintaan menampilkan proses dapur AI secara bertahap.
4. **Anti-halusinasi.** Petatah-petitih divalidasi terhadap daftar kurasi; makna pituah kurasi dikunci.
5. **Safety net.** Mikrofon selalu berdampingan dengan input teks.
6. **Validasi tertinggi tetap adat.** Aplikasi adalah kawan baraja, bukan pengganti Niniak Mamak & LKAAM.

---

## 5. Arsitektur 3+1 Mode

```text
Beranda KatoKito — Zero Friction
├── Tab 1: Tanyo Momen (default)
│   ├── Input situasi, chip cepat, lawan bicara, saluran
│   ├── Dapur AI: proses generator tampil bertahap
│   ├── Output: 2 opsi kalimat + badge Kato + contextual gloss
│   └── Quick actions: salin, TTS, simpan, latih kalimat ini
│
├── Tab 2: Latihan / Roleplay
│   ├── Pilih skenario, balas via suara atau teks
│   ├── Dapur AI: proses evaluator tampil bertahap
│   ├── Output: skor, 3-axis breakdown, diff merah→hijau, TTS contoh
│   └── Simpan saran ke Saku Adat
│
├── Tab 3: Bedah Pituah
│   ├── Tempel pesan WA / petatah-petitih
│   ├── Dapur AI: proses penerjemah adat tampil bertahap
│   ├── Output: arti harfiah, makna tersirat terkunci kurasi, nuansa
│   ├── Keterangan makna tersirat di bawah hasil
│   └── Saran respons sopan + salin/TTS/simpan
│
└── Drawer: Saku Adat
    ├── localStorage: katokito_saku_v1
    ├── Koleksi kalimat & kosakata
    └── Bar penguasaan 4 Kato Nan Ampek
```

---

## 6. Fitur MVP dan Prioritas

| Kode | Fitur | Deskripsi Fungsional | Prioritas | Status |
|---|---|---|---|---|
| F-01 | Tanyo Momen | Input situasi bebas, 3 chip cepat, dropdown lawan bicara dan saluran | P0 | Selesai |
| F-02 | Generator Solusi + Contextual Gloss | 2 variasi kalimat, terjemahan, badge Kato, kata kunci interaktif | P0 | Selesai |
| F-03 | Quick Actions | Salin, TTS, simpan ke Saku Adat, latih kalimat ini | P0 | Selesai |
| F-04 | Cultural Evaluator & Diff-Checker | Skor 0–100, 3 sumbu, diff merah→hijau, TTS contoh | P0 | Selesai |
| F-05 | Bedah Pituah | Makna harfiah, makna tersirat terkunci, nuansa, saran respons | P1 | Selesai |
| F-06 | Saku Adat | localStorage + progres penguasaan Kato Nan Ampek | P2 | Selesai |
| F-07 | Dapur AI Transparan | Peran AI, proses bertahap satu per satu, animasi, progress, replay | P0 Tambahan | Selesai |
| F-08 | Keterangan Makna Tersirat | Penjelasan tambahan di bawah hasil Bedah Pituah | P1 Tambahan | Selesai |

---

## 7. Persyaratan Fungsional Detail

### 7.1 Tanyo Momen

**Input**

- Textarea situasi bebas.
- Chip cepat:
  - Terima kasih ke Mamak
  - Minta maaf ke ortu
  - Menolak halus
- Lawan bicara:
  - Mamak / Orang Tua
  - Guru / Tetua
  - Kawan Sebaya
  - Adik / Kemenakan
  - Mintuo / Besan
- Saluran:
  - Chat WA
  - Lisan Langsung
  - Acara Adat

**Output**

- `target_kato` dan `alasan_kato`.
- Dua opsi:
  - `Ringkas (Chat WA)`
  - `Halus (Lisan)`
- Badge Kato Nan Ampek.
- Kosakata kunci yang bisa diklik untuk melihat arti dan catatan etika pemakaian.
- Satu petatah-petitih kurasi beserta maknanya.
- Sumber output ditampilkan di panel Dapur AI.

**Aksi**

- Salin ke clipboard.
- Dengarkan lewat Web Speech API `speechSynthesis`.
- Simpan kalimat atau kosakata ke Saku Adat.
- Latih kalimat ini: memindahkan teks ke input Latihan/Roleplay.

**Kriteria Penerimaan**

- Klik chip mengisi situasi.
- Kata kunci pada kalimat menampilkan popover arti saat diklik.
- Tanpa API key, endpoint tetap memberi respons fallback lokal.
- Semua petatah pada hasil berasal dari daftar kurasi.

---

### 7.2 Latihan / Roleplay

**Input**

- Kartu skenario dengan target Kato, lawan bicara, level, situasi, dan persona.
- Balasan pengguna via input teks atau mikrofon STT.
- Hasil STT masuk ke textarea untuk dikoreksi pengguna sebelum dikirim.

**Output**

- Skor `skor_total` 0–100.
- Status etika: Tepat / Cukup Tepat / Kurang Tepat.
- `kato_terdeteksi` dan `target_kato`.
- 3-axis breakdown:
  - Etika Posisi
  - Kehalusan Diksi
  - Relevansi Filosofi
- Diff-checker merah→hijau dengan alasan per kata.
- Saran kalimat Minang.
- Balasan karakter 1–2 kalimat.
- Petatah-petitih kurasi.
- TTS untuk saran kalimat.

**Kriteria Penerimaan**

- Tombol mikrofon dan textarea selalu tersampingan.
- Diksi salah yang ditandai benar-benar muncul di teks pengguna.
- Jika tidak ada diksi bermasalah, ditampilkan pesan bahwa diksi sudah santun.
- Saran dapat disalin dan disimpan ke Saku Adat.

---

### 7.3 Bedah Pituah

**Input**

- Textarea ungkapan/pesan adat.
- Contoh cepat petatah kurasi.

**Output**

- `ungkapan_asli`.
- `arti_harfiah`.
- `makna_tersirat`.
- `nuansa`.
- `saran_respons`.
- Badge status:
  - `TERKUNCI KURASI` saat cocok dengan petatah kurasi.
  - `DI LUAR KURASI` saat tidak ada kecocokan kuat.
- `rujukan` berisi petatah kurasi yang dipakai.
- `penjelasan_makna` di bawah hasil.
- Sumber output.

**Aturan Kunci**

- Untuk ungkapan yang cocok dengan kurasi, `arti_harfiah` dan `makna_tersirat` **wajib persis dari knowledge base**, tidak boleh ditulis ulang model.
- Model hanya boleh menyarankan respons dan membantu pencocokan.
- Pencocokan toleran terhadap variasi ejaan, tanda baca, dan bentuk kata seperti `kamanakan`/`kemenakan`.

**Kriteria Penerimaan**

- Input `"Anak dipangku kamanakan dibimbiang"` menghasilkan:
  - Arti harfiah: `"Anak dipangku, kemenakan dibimbing."`
  - Makna tersirat: `"Laki-laki Minang wajib mendidik anak dan membimbing kemenakan."`
  - Badge `TERKUNCI KURASI`.
- Keterangan makna tersirat selalu tampil di bawah hasil.
- Respons sopan dapat disalin, didengar, dan disimpan.

---

### 7.4 Dapur AI — Proses Terlihat

Dapur AI adalah panel wajib pada ketiga mode. Tujuannya membuat pengguna melihat bahwa AI sedang bekerja, bukan langsung memberi jawaban tanpa proses.

**Peran per mode**

| Mode | Peran AI | Tugas |
|---|---|---|
| Tanyo Momen | Mamak Digital (Generator) | Meracik 2 opsi kalimat sopan sesuai lawan bicara dan Kato Nan Ampek |
| Latihan | Mamak Digital (Evaluator) | Menilai tutur, mendeteksi kato, memberi koreksi diff merah→hijau |
| Bedah Pituah | Mamak Digital (Penerjemah Adat) | Menganalisis kiasan, mencocokkan makna kurasi, menyusun respons sopan |

**Perilaku Animasi**

- Saat permintaan dikirim, panel menampilkan status `menganalisis`.
- Langkah proses muncul **satu per satu**. Langkah berikutnya baru tampil setelah langkah sebelumnya selesai.
- Durasi tiap langkah saat request berjalan: sekitar **1,5 detik**.
- Sub-aktivitas berganti sekitar **0,48 detik** untuk memberi kesan AI sedang menganalisis.
- Progress bar bergerak mengikuti langkah.
- Saat hasil diterima, seluruh proses diputar ulang pelan sekitar **1,1 detik per langkah** agar pengguna sempat melihatnya.
- Hasil tetap dirender langsung; replay proses tidak menahan output.

**Langkah Proses Tanyo Momen**

1. Membaca situasi & lawan bicara.
2. Mini-RAG: menyuntikkan 4 Kato + 20 petatah kurasi.
3. AI meracik 2 opsi kalimat + kosakata.
4. Guardrail: validasi JSON & petatah.

**Langkah Proses Latihan**

1. Membaca kalimatmu + konteks skenario.
2. Mini-RAG: menyuntikkan aturan tutur & petatah.
3. AI menilai etika, skor 3-sumbu, diff-checker.
4. Guardrail: cek diksi benar-benar ada di teks.

**Langkah Proses Bedah Pituah**

1. Membaca ungkapan/pesan yang kamu tempel.
2. Mencocokkan ke 20 petatah kurasi.
3. AI membedah arti harfiah, makna tersirat, nuansa.
4. Guardrail: makna dikunci kurasi & susun respons.

**Kriteria Penerimaan**

- Pengguna melihat peran AI di semua mode.
- Proses tidak tampil sekaligus; proses tampil berurutan.
- Animasi tidak terlalu cepat dan bisa dilihat saat demo.
- Panel menampilkan informasi knowledge base dan guardrail anti-halusinasi.
- Sumber hasil ditampilkan di akhir proses.

---

### 7.5 Saku Adat

**Penyimpanan**

- Key localStorage: `katokito_saku_v1`.
- Maksimal 60 item terakhir.
- Item: `id`, `teks`, `arti`, `jenis` (`kalimat`/`kosakata`), `kato`, `waktu`.

**Fungsi**

- Simpan kalimat dari Tanyo Momen, evaluator, dan Bedah Pituah.
- Simpan kosakata kunci.
- Salin dan dengarkan item tersimpan.
- Hapus item.
- Bar penguasaan untuk Mandaki, Manurun, Mandata, Malereng.

**Kriteria Penerimaan**

- Data tetap ada setelah refresh.
- Duplikat teks+jenis tidak disimpan ulang.
- Progres penguasaan berubah saat item baru disimpan.

---

## 8. Knowledge Base dan Mini-RAG

**Lokasi:** `src/data/knowledge.ts`

**Isi**

- 4 aturan Kato Nan Ampek:
  - Mandaki
  - Manurun
  - Mandata
  - Malereng
- 20 petatah-petitih kurasi beserta arti, makna, dan konteks.

**Mekanisme**

- `buildKnowledgeContext()` menyuntikkan seluruh aturan dan petatah ke system prompt.
- Petatah hasil model divalidasi terhadap daftar kurasi.
- Bedah Pituah mengunci arti dan makna dari kurasi saat ada kecocokan.
- Diff-checker evaluator hanya menerima pasangan kata salah yang benar-benar ada di teks pengguna.

---

## 9. Kontrak API

Semua endpoint menerima dan mengembalikan JSON. Jika `GEMINI_API_KEY` tidak tersedia, endpoint memakai fallback aturan lokal agar demo tetap berjalan.

### 9.1 POST `/api/tanyo-momen`

**Request**

```json
{
  "situasi": "Terima kasih ke Mamak karena sudah bantu biaya sekolah",
  "lawanBicara": "Mamak / Orang Tua",
  "saluran": "Chat WA"
}
```

**Response**

```json
{
  "target_kato": "Kato Mandaki",
  "alasan_kato": "Lawan bicara adalah Mamak, sehingga tutur harus merendah dan penuh hormat.",
  "opsi_kalimat": [
    {
      "tipe": "Ringkas (Chat WA)",
      "teks_minang": "Tarimo kasih banyak yo Mak ateh bantuan Mamak ka ambo.",
      "arti_indonesia": "Terima kasih banyak ya Mak atas bantuan Mamak kepada saya."
    },
    {
      "tipe": "Halus (Lisan)",
      "teks_minang": "Ampun Mak, sabalun jo sasudahnyo ambo ucapkan tarimo kasih nan indak tahinggo ateh bantuan Mamak ka ambo.",
      "arti_indonesia": "Mohon maaf Mak, sebelum dan sesudahnya saya ucapkan terima kasih tak terhingga atas bantuan Mamak kepada saya."
    }
  ],
  "kosakata_kunci": [
    {
      "kata": "ambo",
      "arti": "saya (halus/merendah)",
      "catatan": "Dipakai saat mandaki/malereng, bukan awak/den."
    }
  ],
  "petatah_petitih": {
    "teks": "Bajalan paliharo kaki, bakato paliharo lidah.",
    "makna": "Berhati-hati dalam bertindak dan bertutur kata."
  },
  "sumber": "Aturan kurasi lokal + Mini-RAG"
}
```

---

### 9.2 POST `/api/evaluate`

**Request**

```json
{
  "pesan": "Ampun Mamak, buliah ambo manuntuik ilimu ka Padang?",
  "target": "Kato Mandaki",
  "lawanBicara": "Mamak (paman dari pihak ibu)",
  "situasi": "Kemenakan meminta restu merantau kuliah",
  "persona": "Mamak sayang kemenakan tetapi tegas",
  "contohJawabanBaik": "Ampun Mamak, buliah ambo manuntuik ilimu ka Padang?",
  "contohBalasanBaik": "Nah, baitu kamanakan. Restu Mamak ado.",
  "contohBalasanBuruk": "Cubo pikia baliak caro kau manyampaian."
}
```

**Response**

```json
{
  "kato_terdeteksi": "Kato Mandaki",
  "target_kato": "Kato Mandaki",
  "status_etika": "Tepat",
  "skor_total": 88,
  "breakdown_skor": {
    "etika_posisi": 92,
    "kehalusan_diksi": 86,
    "relevansi_filosofi": 87
  },
  "diff_checker": [],
  "saran_kalimat_minang": "Ampun Mamak, buliah ambo manuntuik ilimu ka Padang?",
  "balasan_karakter": "Nah, baitu kamanakan. Restu Mamak ado.",
  "petatah_petitih": "Bajalan paliharo kaki, bakato paliharo lidah.",
  "catatan": "Dinilai dengan mesin aturan lokal.",
  "sumber": "Aturan lokal + kurasi Kato Nan Ampek"
}
```

---

### 9.3 POST `/api/bedah-pituah`

**Request**

```json
{
  "teks": "Anak dipangku kamanakan dibimbiang"
}
```

**Response**

```json
{
  "ungkapan_asli": "Anak dipangku kamanakan dibimbiang",
  "arti_harfiah": "Anak dipangku, kemenakan dibimbing.",
  "makna_tersirat": "Laki-laki Minang wajib mendidik anak dan membimbing kemenakan.",
  "nuansa": "Pesan Adat / Pengingat",
  "saran_respons": "Baik Mak/Uda, tarimo kasih ateh pituahnyo. InsyaAllah akan ambo jago elok-elok.",
  "sumber": "KURASI LOKAL (terkunci) / makna tidak diubah AI",
  "rujukan": "Anak dipangku, kemenakan dibimbiang.",
  "status_kurasi": "cocok dengan petatah kurasi",
  "penjelasan_makna": "Pituah ini mengajarkan: Laki-laki Minang wajib mendidik anak dan membimbing kemenakan. Kiasan ini dipakai untuk mengingatkan dengan cara yang halus, agar pesan adat sampai tanpa menyinggung perasaan."
}
```

---

## 10. Desain UI/UX

### 10.1 Palet Warna

| Peran | Warna |
|---|---|
| Latar Warm Ivory | `#FAF8F5` |
| Marawa Maroon | `#7A1C1C` |
| Songket Gold | `#D4A017` |
| Teks Charcoal | `#1E1E1E` |
| Teks tubuh | `#3d2f28` |

### 10.2 Tipografi

- UI dan skor: **Plus Jakarta Sans**
- Petatah-petitih dan kutipan adat: **Lora**
- Font fallback disiapkan untuk kondisi offline.

### 10.3 Komponen Kunci

- Header dengan logo KatoKito dan tombol Saku Adat.
- Tab bar dengan tiga mode utama.
- Kartu form dan kartu hasil dengan shadow lembut.
- Badge Kato Nan Ampek.
- Popover contextual gloss.
- Dapur AI dengan progress bar dan animasi.
- Diff-checker merah→hijau.
- Drawer Saku Adat.
- Footer etika wajib.

### 10.4 Footer Wajib

> KatoKito adalah kawan baraja sebelum turun ke medan nan bapaneh. Validasi adat tertinggi tetap pada Niniak Mamak & LKAAM.

---

## 11. Persyaratan Non-Fungsional

| Kode | Persyaratan | Target |
|---|---|---|
| N-01 | Latensi API | Maksimal 3 detik untuk respons AI; fallback lokal tersedia |
| N-02 | Keandalan demo | Aplikasi tetap berfungsi tanpa `GEMINI_API_KEY` |
| N-03 | Aksesibilitas | Tombol STT berdampingan dengan input teks |
| N-04 | Responsivitas | Mobile-first, nyaman di layar kecil dan desktop |
| N-05 | Privasi | Tanpa login dan tanpa database; data hanya di localStorage |
| N-06 | Cultural safety | Petatah dan makna kurasi tidak diubah model |
| N-07 | Transparansi AI | Proses AI wajib terlihat dan berurutan |
| N-08 | Konsistensi | Build, lint, dan typecheck lulus |

---

## 12. Alur Demo Singkat

1. Buka `/`.
2. Di **Tanyo Momen**, klik chip `Terima kasih ke Mamak`, pilih `Chat WA`, lalu kirim.
3. Tunjukkan panel **Dapur AI** yang berjalan langkah demi langkah.
4. Tunjukkan dua opsi kalimat, klik kata `ambo`, lalu salin/TTS.
5. Simpan kalimat ke Saku Adat.
6. Pindah ke **Bedah Pituah**, masukkan `Anak dipangku kamanakan dibimbiang`.
7. Tunjukkan proses Dapur AI, badge `TERKUNCI KURASI`, rujukan kurasi, makna tersirat, dan keterangan makna.
8. Pindah ke **Latihan**, pilih skenario Mamak, kirim balasan salah/sopan, tunjukkan skor dan diff-checker.
9. Buka Saku Adat untuk menunjukkan retensi dan bar penguasaan.

---

## 13. Out of Scope

Masuk roadmap pasca-hackathon:

- Login/register.
- Cloud database dan sinkronisasi lintas perangkat.
- Dashboard guru Muatan Lokal Keminangkabauan/eks-BAM.
- Multi-dialek Luhak: Agam, Tanah Datar, Limapuluh Kota.
- Analitik skor lintas pengguna.
- Mode offline penuh dengan model lokal.

---

## 14. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| AI mengarang petatah | Validasi ketat terhadap 20 petatah kurasi |
| AI mengubah makna pituah | Makna kurasi dikunci untuk input yang cocok |
| Microphone gagal di panggung | Input teks selalu tersedia sebagai safety net |
| API key kosong/API lambat | Fallback aturan lokal dan probe timeout |
| Proses AI terlalu cepat tidak terlihat | Dapur AI menampilkan langkah satu per satu dan replay pelan |
| Salah paham Kato | Badge target, alasan, dan contextual gloss ditampilkan |

---

## 15. Definition of Done

- [x] Tiga mode utama dan drawer Saku Adat berjalan tanpa login.
- [x] Tiga endpoint API sesuai kontrak.
- [x] Mini-RAG menyuntikkan Kato Nan Ampek dan 20 petatah kurasi.
- [x] Dapur AI menampilkan proses bertahap di semua mode.
- [x] Bedah Pituah mengunci makna kurasi dan menampilkan penjelasan makna tersirat.
- [x] Quick actions salin, TTS, simpan, latih tersedia.
- [x] Diff-checker merah→hijau dan 3-axis breakdown tersedia.
- [x] Footer etika ditampilkan.
- [x] `npm run build`, `npm run lint`, dan `npx tsc --noEmit` lulus.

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

---

## Implementation alignment — KatoKito

Catatan ini melengkapi spesifikasi awal agar nama dan alur sesuai dengan aplikasi sekarang.

- Nama produk dan asisten: **KatoKito**. Nama lama pada materi desain bukan nama aplikasi.
- Penyimpanan Saku Adat memakai key katokito_saku_v1 di localStorage; tidak ada sinkronisasi cloud. Pengguna dapat membuat dan memulihkan berkas cadangan JSON dari drawer.
- Gemini bersifat opsional. Model dipilih dengan ID API yang tersedia di akun; key hanya disimpan di .env.local server-side. Tidak ada Google Search grounding.
- Kosa kata dari MinangNLP hanya petunjuk padanan kata. Ia tidak memvalidasi ragam, kesantunan, atau makna adat. Klaim pituah tanpa rujukan yang cocok harus berstatus belum terverifikasi.
- Contoh evaluator dan bahan peninjauan ada di docs/evaluation-cases.json serta docs/minang-speaker-review.md. Status ragam tetap menunggu validasi penutur sampai peninjauan nyata dicatat.
- Dalam Roleplay, pengguna berbicara sebagai dirinya sendiri; karakter berbicara sebagai lawan bicara terpilih. Skor adalah panduan belajar, bukan penilaian adat baku.
