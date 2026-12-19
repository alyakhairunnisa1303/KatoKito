# Keamanan dan kesiapan rilis

## Gemini API key

- Simpan key hanya di `.env.local` pada server Next.js. Jangan memakai awalan `NEXT_PUBLIC_` dan jangan pernah mengirim key ke browser.
- `GEMINI_MODEL` harus berisi ID API persis, bukan nama tampilan. Contoh: `gemini-helium` (bukan `Gemini Helium`); periksa [daftar model resmi](https://ai.google.dev/gemini-api/docs/models) untuk ID dan akses terbaru.
- `.env.local` diabaikan Git; `.env.example` hanya memuat nama variabel dan contoh model, tanpa kredensial.
- API key pernah ditempelkan dalam percakapan. Cabut key tersebut di Google AI Studio, buat key baru, lalu perbarui `.env.local`. Key baru tidak perlu dikirim ke chat atau commit.
- Sebelum rilis, periksa `git status` dan `git ls-files` untuk memastikan berkas env lokal tidak ikut terlacak. Jangan mencetak isi key ke terminal/log.

## Sebelum rilis

1. Jalankan typecheck, lint, dan build sesuai skrip proyek.
2. Jalankan kasus di [`evaluation-cases.json`](./evaluation-cases.json) secara manual dan catat hasilnya; semua contoh Minang masih perlu peninjauan penutur.
3. Pastikan seluruh endpoint tetap memberi pesan fallback yang jelas jika Gemini tidak tersedia.
4. Pastikan perubahan skema data Saku tetap dapat mengimpor cadangan versi sebelumnya.
5. Minta peninjauan penutur dan pemilik rujukan adat sebelum menampilkan klaim sebagai tervalidasi.
