# Data terbuka Minangkabau

KatoKito memakai retrieval lokal. Gemini (bila diaktifkan) hanya merangkai jawaban dari konteks yang sudah ditemukan aplikasi; request tidak mengaktifkan Google Search grounding.

## Data yang dipakai aplikasi

### MinangNLP: kamus Minangkabau–Indonesia

- Dataset: [`src/data/open_minang_lexicon.json`](../src/data/open_minang_lexicon.json), 11.905 pasangan kata.
- Asal: [fajri91/minangNLP](https://github.com/fajri91/minangNLP), berkas `resources/kamus_minang_id.dic`.
- Lisensi repositori: MIT. Pemberitahuan hak cipta: © 2020 fajri91. Dataset disalin untuk penggunaan aplikasi dan atribusi ini.
- Sitasi karya: Fajri Koto dan Ikhwan Koto, “Towards Computational Linguistics in Minangkabau Language: Studies on Sentiment Analysis and Machine Translation,” PACLIC 2020, [paper](https://aclanthology.org/2020.paclic-1.17/).
- Pemakaian: petunjuk padanan kata untuk membantu generasi Tanyo Momen. Entri korpus bukan validasi dialek, tingkat kesopanan, Kato Nan Ampek, atau makna petatah-petitih.
- Batasan: terjemahan per kata dapat kehilangan konteks dan variasi daerah; kurasi aplikasi serta penutur tetap diperlukan untuk saran budaya.

## Sumber terbuka yang belum diimpor

### Corpus Minangkabau (Mendeley Data)

- [Dataset DOI 10.17632/kch8f4smtw.1](https://data.mendeley.com/datasets/kch8f4smtw/1), lisensi CC BY 4.0.
- Deskripsi menyebut 520 kalimat Minang/Indonesia yang seluruhnya berupa pantun dan puisi, dihimpun dari situs dan buku.
- Belum dimasukkan ke runtime: bentuk puisi bukan dasar yang aman untuk membetulkan percakapan sehari-hari atau memastikan makna adat. Jika kelak diimpor, tampilkan atribusi dan tautan sumber per contoh.

## Sumber yang tidak dipakai sebagai fakta budaya

Korpus terjemahan Wikipedia atau teks hasil crawl boleh membantu pencarian bahasa setelah lisensi dan asal tiap bagiannya diperiksa. Teks itu tidak boleh otomatis dipakai untuk menyatakan etika, ragam tutur, atau tafsir adat. Makna pituah tetap harus punya rujukan yang mendukung; bila tidak ada, aplikasi menyatakan belum terverifikasi.

## Alur pembaruan data

1. Simpan nama sumber, URL/DOI, versi/tanggal, lisensi, sitasi, dan batas penggunaan bersama dataset.
2. Pisahkan data leksikal dari contoh percakapan dan tafsir adat.
3. Rekam bentuk asli dan daerah tutur bila diketahui; jangan menyamakan variasi sebagai satu bentuk baku.
4. Tinjau perubahan dengan penutur Minangkabau, lalu catat status validasinya sebelum label “terverifikasi” ditampilkan.
