"use client";
<<<<<<< HEAD
import { useEffect, useRef, useState } from "react";

type Mode = "tanyo" | "latihan" | "bedah";

const ROLE: Record<Mode, { nama: string; tugas: string }> = {
  tanyo: { nama: "Mamak Digital (Generator)", tugas: "Meracik 2 opsi kalimat sopan sesuai lawan bicara & Kato Nan Ampek (rujukan kamus/kurasi)." },
  latihan: { nama: "Mamak Digital (Evaluator)", tugas: "Menilai tuturmu, mendeteksi kato, dan memberi koreksi diff merah→hijau." },
  bedah: { nama: "Mamak Digital (Penerjemah Adat)", tugas: "Menganalisis kiasan, mencocokkan makna kurasi, dan menyusun respons sopan." },
};

const STEPS: Record<Mode, { label: string; aktif: string; selesai: string }[]> = {
  tanyo: [
    { label: "Membaca situasi & lawan bicara", aktif: "Mamak sedang membaca situasi yang kamu ketik...", selesai: "Situasi & lawan bicara terbaca." },
    { label: "Mini-RAG: 4 Kato + kamus kosa kata + 20 petatah kurasi", aktif: "Mengambil kamus/aturan Kato Nan Ampek dari knowledge base...", selesai: "Knowledge base (kamus + kurasi) siap dipakai." },
    { label: "AI meracik 2 opsi kalimat + kosakata", aktif: "Menyusun kalimat Ringkas (WA) dan Halus (Lisan)...", selesai: "2 opsi kalimat tersusun." },
    { label: "Guardrail: validasi JSON & petatah", aktif: "Memeriksa struktur JSON dan memastikan petatah dari kurasi...", selesai: "Validasi selesai; petatah sah." },
  ],
  latihan: [
    { label: "Membaca kalimatmu + konteks skenario", aktif: "Mamak sedang membaca tutur yang kamu kirim...", selesai: "Kalimat & skenario terbaca." },
    { label: "Mini-RAG: aturan tutur + kamus kosa kata + petatah", aktif: "Mengambil kamus/aturan Kato Nan Ampek sebagai rujukan penilaian...", selesai: "Rujukan kamus & adat termuat." },
    { label: "AI menilai etika, skor 3-sumbu, diff-checker", aktif: "Menganalisis etika posisi, diksi, dan filosofi tutur...", selesai: "Skor & koreksi diksi terbentuk." },
    { label: "Guardrail: cek diksi benar-benar ada di teks", aktif: "Memverifikasi kata salah ada di kalimatmu dan petatah valid...", selesai: "Diff-checker tervalidasi." },
  ],
  bedah: [
    { label: "Membaca ungkapan/pesan yang kamu tempel", aktif: "Mamak sedang membaca pituah yang kamu tempel...", selesai: "Ungkapan terbaca." },
    { label: "Mencocokkan ke 20 petatah kurasi (rujukan LKAAM/BAM)", aktif: "Menganalisis kiasan & mencocokkan dengan daftar petatah kurasi...", selesai: "Kecocokan kurasi ditemukan." },
    { label: "AI membedah arti harfiah, makna tersirat, nuansa", aktif: "Membedah arti kata, makna tersirat, dan nuansa adat...", selesai: "Makna terbaca dengan aman." },
    { label: "Guardrail: makna dikunci kurasi & susun respons", aktif: "Mengunci makna sesuai kurasi lalu merangkai respons sopan...", selesai: "Respons sopan siap." },
  ],
};

const SERIES: Record<Mode, string[][]> = {
  tanyo: [
    ["menapis kalimat", "memetakan niat", "mengenali nada"],
    ["memilih kato", "membuka kamus", "menandai logat"],
    ["merangkai diksi", "menyesuaikan saluran", "menguji sopan"],
    ["memeriksa JSON", "memvalidasi petatah", "merapikan hasil"],
  ],
  latihan: [
    ["membaca tutur", "memetakan skenario", "menangkap nada"],
    ["membuka aturan", "memilih rujukan", "menyiapkan pembanding"],
    ["mendeteksi kato", "mengukur etika", "menimbang diksi"],
    ["memverifikasi diksi", "memeriksa petatah", "mengunci skor"],
  ],
  bedah: [
    ["membaca pituah", "memisah kata", "menangkap kiasan"],
    ["mencari padanan", "membandingkan 20 kurasi", "memilih sources"],
    ["mengurai harfiah", "menafsir tersirat", "menetapkan nuansa"],
    ["mengunci makna", "menjaga adab", "merangkai respons"],
  ],
};

const STEP_MS = 1500;
const REPLAY_MS = 1100;

export default function DapurAI({ mode, loading, done, sumber, ms }: { mode: Mode; loading: boolean; done: boolean; sumber?: string; ms?: number }) {
  const [tick, setTick] = useState(0);
  const [subTick, setSubTick] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [replay, setReplay] = useState(false);
  const started = useRef<number>(0);
  const tickRef = useRef(0);
  const steps = STEPS[mode];
  const role = ROLE[mode];

  useEffect(() => {
    if (loading) {
      started.current = Date.now();
      setReplay(false); setTick(0); setSubTick(0); setElapsed(0); tickRef.current = 0;
      const progress = setInterval(() => {
        const e = Date.now() - started.current;
        const next = Math.min(steps.length - 1, Math.floor(e / STEP_MS));
        tickRef.current = next;
        setElapsed(e);
        setTick(next);
      }, 100);
      const sub = setInterval(() => setSubTick((n) => (n + 1) % SERIES[mode][Math.min(tickRef.current, SERIES[mode].length - 1)].length), 480);
      return () => { clearInterval(progress); clearInterval(sub); };
    }
    if (done) {
      setTick(steps.length - 1);
      setReplay(true);
      const seq = setInterval(() => setTick((n) => {
        const next = n >= steps.length - 1 ? 0 : n + 1;
        tickRef.current = next;
        return next;
      }), REPLAY_MS);
      const sub = setInterval(() => setSubTick((n) => n + 1), 480);
      const stop = setTimeout(() => { clearInterval(seq); clearInterval(sub); setTick(steps.length - 1); setReplay(false); }, steps.length * REPLAY_MS);
      return () => { clearInterval(seq); clearInterval(sub); clearTimeout(stop); };
    }
    setTick(0); setReplay(false);
  }, [loading, done, mode, steps.length]);

  const animating = loading || replay;
  const finished = done && !animating;
  const pct = loading ? Math.min(96, 10 + ((tick + (elapsed % STEP_MS) / STEP_MS) / steps.length) * 86) : replay ? ((tick + 1) / steps.length) * 100 : finished ? 100 : 0;

  return (
    <div className={`relative overflow-hidden rounded-2xl border ${finished || animating ? "border-[#d9bd7d] bg-[#fffaf0]" : "border-[#e8ded1] bg-[#fbf7f1]"} p-4`}>
      {(loading || replay) && <div className="pointer-events-none absolute inset-0 dapur-sweep" aria-hidden />}
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg text-[#f6d46a] ${animating ? "bg-[#7A1C1C] dapur-icon" : "bg-[#7A1C1C]"}`}>{animating ? "⚙" : finished ? "✓" : "⚙"}</span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#B88412]">Dapur AI — proses terlihat</p>
            <p className="text-sm font-bold text-[#4a2d24]">Peran: {role.nama}</p>
            <p className="mt-0.5 text-[11px] text-[#7a6a5d]">{role.tugas}</p>
          </div>
        </div>
        <div className="text-right shrink-0">
          {animating && <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7A1C1C] px-2.5 py-1 text-[10px] font-bold text-white"><span className="h-1.5 w-1.5 rounded-full bg-[#f6d46a] animate-ping" />{loading ? "menganalisis" : "memutar proses"}</span>}
          {finished && <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5ec] px-2.5 py-1 text-[10px] font-bold text-[#2E7D5B]">✓ selesai{typeof ms === "number" ? ` · ${(ms / 1000).toFixed(1)}s` : ""}</span>}
        </div>
      </div>

      <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-[#eadfce]">
        <div className={`h-full rounded-full ${finished ? "bg-[#2E7D5B]" : "bg-[#D4A017]"} transition-all duration-200`} style={{ width: `${pct}%` }} />
      </div>

      <div className="relative mt-3 space-y-2">
        {steps.map((s, i) => {
          const state = animating ? (i < tick ? "done" : i === tick ? "run" : "hide") : finished ? "done" : "idle";
          if (state === "hide") return null;
          const series = SERIES[mode][Math.min(i, SERIES[mode].length - 1)];
          return (
            <div key={i} className={`flex items-start gap-2.5 rounded-lg px-2 py-1.5 transition-all duration-300 rise-in ${state === "run" ? "bg-[#fff4d9] dapur-step" : ""}`}>
              <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-all duration-300 ${state === "done" ? "bg-[#2E7D5B] text-white" : state === "run" ? "bg-[#D4A017] text-white animate-pulse" : "bg-[#eadfce] text-[#a08f80]"}`}>
                {state === "done" ? "✓" : i + 1}
              </span>
              <div className="min-w-0">
                <p className={`text-[11px] font-semibold ${state === "run" ? "text-[#7A1C1C]" : state === "done" ? "text-[#5f5148]" : "text-[#a08f80]"}`}>{s.label}</p>
                <p className={`mt-0.5 text-[10px] ${state === "run" ? "text-[#B88412]" : "text-[#a08f80]"}`}>
                  {state === "run" ? s.aktif : state === "done" ? s.selesai : "Menunggu giliran..."}
                  {state === "run" && <span className="ml-2 font-bold text-[#B88412]">Langkah {i + 1} dari {steps.length}</span>}
                </p>
                {state === "run" && (
                  <span className="mt-1 inline-flex items-center gap-1 text-[10px] italic text-[#9a7119]">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#D4A017] animate-ping" />
                    {series[subTick % series.length]}...
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative mt-3 flex flex-wrap items-center gap-2 border-t border-[#eadfce] pt-2.5 text-[10px] text-[#7a6a5d]">
        <span className="rounded-full bg-[#f4ede3] px-2 py-1">📚 Knowledge: 4 Kato Nan Ampek + 20 Petatah kurasi</span>
        <span className="rounded-full bg-[#f4ede3] px-2 py-1">🛡️ Anti-halusinasi: makna petatah dikunci kurasi</span>
        {sumber && <span className="rounded-full bg-[#eef7f1] px-2 py-1 font-semibold text-[#2e7d5b]">Sumber: {sumber}</span>}
=======

export type ProcessMode = "tanyo" | "latihan" | "bedah";

export const PROCESS_META: Record<ProcessMode, { title: string; subtitle: string; role: string }> = {
  tanyo: {
    title: "Meracik kalimat sopan",
    subtitle: "KatoLoka menyiapkan dua pilihan tutur yang sesuai momen.",
    role: "Mamak Digital · Generator"
  },
  latihan: {
    title: "Menilai tutur kamu",
    subtitle: "KatoLoka menimbang etika, diksi, dan koreksi kata demi kata.",
    role: "Mamak Digital · Evaluator"
  },
  bedah: {
    title: "Membedah makna pituah",
    subtitle: "KatoLoka mengurai kiasan dan menjaga makna tetap pada kurasi.",
    role: "Mamak Digital · Penerjemah Adat"
  }
};

export const PROCESS_STEPS: Record<ProcessMode, { label: string; aktif: string; selesai: string; detail: string[] }[]> = {
  tanyo: [
    {
      label: "Membaca situasi & lawan bicara",
      aktif: "Memetakan niat, nada, dan posisi lawan bicara...",
      selesai: "Situasi dan lawan bicara terbaca.",
      detail: ["menapis kalimat", "memetakan niat", "mengenali nada"]
    },
    {
      label: "Menyiapkan rujukan tutur",
      aktif: "Memuat Kato Nan Ampek, kamus, dan petatah kurasi...",
      selesai: "Rujukan kurasi siap dipakai.",
      detail: ["memilih kato", "membuka kamus", "menandai logat"]
    },
    {
      label: "AI meracik dua pilihan kalimat",
      aktif: "Menyusun versi Ringkas (WA) dan Halus (Lisan)...",
      selesai: "Dua pilihan kalimat tersusun.",
      detail: ["merangkai diksi", "menyesuaikan saluran", "menguji sopan"]
    },
    {
      label: "Guardrail & validasi akhir",
      aktif: "Memeriksa struktur hasil dan kesahan petatah...",
      selesai: "Hasil tervalidasi.",
      detail: ["memeriksa JSON", "memvalidasi petatah", "merapikan hasil"]
    }
  ],
  latihan: [
    {
      label: "Membaca kalimat & skenario",
      aktif: "Menangkap tutur yang kamu kirim dan konteksnya...",
      selesai: "Kalimat dan skenario terbaca.",
      detail: ["membaca tutur", "memetakan skenario", "menangkap nada"]
    },
    {
      label: "Menyiapkan rujukan penilaian",
      aktif: "Memuat aturan tutur, kamus, dan petatah kurasi...",
      selesai: "Rujukan kamus dan adat termuat.",
      detail: ["membuka aturan", "memilih rujukan", "menyiapkan pembanding"]
    },
    {
      label: "AI menilai etika & diksi",
      aktif: "Menimbang skor tiga sumbu dan diff-checker...",
      selesai: "Skor dan koreksi diksi terbentuk.",
      detail: ["mendeteksi kato", "mengukur etika", "menimbang diksi"]
    },
    {
      label: "Guardrail & kunci hasil",
      aktif: "Memastikan kata yang ditandai memang ada di teks...",
      selesai: "Diff-checker tervalidasi.",
      detail: ["memverifikasi diksi", "memeriksa petatah", "mengunci skor"]
    }
  ],
  bedah: [
    {
      label: "Membaca ungkapan adat",
      aktif: "Memisah kata dan menangkap kiasan awal...",
      selesai: "Ungkapan terbaca.",
      detail: ["membaca pituah", "memisah kata", "menangkap kiasan"]
    },
    {
      label: "Mencocokkan kurasi petatah",
      aktif: "Membandingkan makna dengan daftar petatah kurasi...",
      selesai: "Kecocokan kurasi ditemukan.",
      detail: ["mencari padanan", "membandingkan kurasi", "memilih sumber"]
    },
    {
      label: "AI mengurai makna",
      aktif: "Membedah arti harfiah, makna tersirat, dan nuansa...",
      selesai: "Makna terbaca dengan aman.",
      detail: ["mengurai harfiah", "menafsir tersirat", "menetapkan nuansa"]
    },
    {
      label: "Guardrail & respons sopan",
      aktif: "Mengunci makna lalu merangkai respons yang beradab...",
      selesai: "Respons sopan siap.",
      detail: ["mengunci makna", "menjaga adab", "merangkai respons"]
    }
  ]
};

export default function DapurAI({
  mode,
  open,
  active,
  phase = "running",
  ms,
  sumber
}: {
  mode: ProcessMode;
  open: boolean;
  active: number;
  phase?: "running" | "done";
  ms?: number;
  sumber?: string;
}) {
  if (!open) return null;

  const steps = PROCESS_STEPS[mode];
  const meta = PROCESS_META[mode];
  const done = phase === "done" || active >= steps.length;
  const currentIndex = Math.min(Math.max(active, 0), steps.length - 1);
  const current = steps[currentIndex];
  const pct = done ? 100 : Math.min(96, ((active + 0.4) / steps.length) * 100);

  return (
    <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="proses-judul">
      <div className="modal-card relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#e3d4be] bg-white shadow-2xl">
        {!done && <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 overflow-hidden"><span className="dapur-sweep block h-full w-1/2" /></span>}

        <div className="flex items-start gap-4 border-b border-[#efe4d6] bg-gradient-to-br from-[#fffaf1] to-[#f7efe3] p-5 sm:p-6">
          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl text-[#f6d46a] shadow-sm ${done ? "bg-[#2E7D5B]" : "bg-[#7A1C1C] dapur-icon"}`}>
            {done ? "✓" : "⚙"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="eyebrow">{done ? "Proses selesai" : "Dapur AI sedang bekerja"}</p>
            <h2 id="proses-judul" className="mt-1 font-display text-xl font-bold text-[#7A1C1C]">{meta.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#7a6a5d]">{meta.subtitle}</p>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[#B88412]">{meta.role}</p>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${done ? "bg-[#dff3e6] text-[#226b4c]" : "bg-[#7A1C1C] text-white"}`}>
            {done ? typeof ms === "number" ? `${(ms / 1000).toFixed(1)}s` : "siap" : `${Math.min(active + 1, steps.length)}/${steps.length}`}
          </span>
        </div>

        <div className="px-5 pt-5 sm:px-6">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#8a7a6d]">
            <span>{done ? "Semua tahap selesai" : "Proses berjalan berurutan"}</span>
            <span>{Math.round(pct)}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#eee3d4]">
            <div className={`h-full rounded-full transition-all duration-500 ease-out ${done ? "bg-[#2E7D5B]" : "bg-gradient-to-r from-[#B88412] to-[#D4A017]"}`} style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="px-5 py-5 sm:px-6">
          <div key={active} className="rise-in rounded-2xl border border-[#ead9bc] bg-[#fffaf0] p-4">
            <div className="flex items-start gap-3">
              <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-[#2E7D5B] text-white" : "bg-[#D4A017] text-white dapur-step"}`}>
                {done ? "✓" : currentIndex + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#4a2d24]">{done ? "Hasil siap ditampilkan" : current.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#7a6a5d]">
                  {done ? "KatoLoka menyajikan hasil di bawah setelah semua tahap selesai." : current.aktif}
                </p>
                {!done && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold italic text-[#B88412]">
                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#D4A017]" />
                    {current.detail[active % current.detail.length]}...
                  </p>
                )}
              </div>
            </div>
          </div>

          <ol className="mt-4 space-y-2">
            {steps.map((s, i) => {
              const selesai = done || i < active;
              const berjalan = !done && i === active;
              return (
                <li key={s.label} className={`flex items-center gap-3 rounded-xl px-3 py-2 transition ${berjalan ? "bg-[#fff4d9]" : "bg-[#fbf7f1]"}`}>
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${selesai ? "bg-[#2E7D5B] text-white" : berjalan ? "bg-[#D4A017] text-white" : "bg-[#e8ded1] text-[#a08f80]"}`}>
                    {selesai ? "✓" : i + 1}
                  </span>
                  <span className={`truncate text-[11px] font-semibold ${selesai ? "text-[#5f5148]" : berjalan ? "text-[#7A1C1C]" : "text-[#a08f80]"}`}>{s.label}</span>
                  {berjalan && <span className="ml-auto shrink-0 text-[10px] font-bold text-[#B88412]">berjalan</span>}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#efe4d6] bg-[#fbf7f1] px-5 py-3.5 text-[10px] text-[#7a6a5d] sm:px-6">
          <span className="rounded-full bg-white px-2.5 py-1 font-semibold">Kurasi LKAAM/BAM · anti-halusinasi</span>
          {done && sumber ? <span className="font-semibold text-[#2e7d5b]">Sumber: {sumber}</span> : <span>Langkah berikutnya menunggu yang ini selesai.</span>}
        </div>
>>>>>>> master
      </div>
    </div>
  );
}
<<<<<<< HEAD

=======
>>>>>>> master
