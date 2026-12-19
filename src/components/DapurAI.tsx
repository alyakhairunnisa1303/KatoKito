"use client";

export type ProcessMode = "tanyo" | "latihan" | "bedah";

export const PROCESS_META: Record<ProcessMode, { title: string; subtitle: string; role: string }> = {
  tanyo: {
    title: "Meracik kalimat sopan",
    subtitle: "KatoKito menyiapkan dua pilihan tutur yang sesuai momen.",
    role: "Mamak Digital · Generator"
  },
  latihan: {
    title: "Menilai tutur kamu",
    subtitle: "KatoKito menimbang etika, diksi, dan koreksi kata demi kata.",
    role: "Mamak Digital · Evaluator"
  },
  bedah: {
    title: "Membedah makna pituah",
    subtitle: "KatoKito mengurai kiasan dan menjaga makna tetap pada kurasi.",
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
                  {done ? "KatoKito menyajikan hasil di bawah setelah semua tahap selesai." : current.aktif}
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
      </div>
    </div>
  );
}

