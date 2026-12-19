"use client";
import type { ReactNode } from "react";
import ScoreRing from "./ScoreRing";
import type { Evaluation } from "@/app/api/evaluate/route";

function tandai(teks: string, daftar: string[], kelas: string): ReactNode {
  const kata = Array.from(new Set(daftar.map((k) => k.trim()).filter(Boolean))).sort((a, b) => b.length - a.length);
  if (!teks || kata.length === 0) return teks;
  const lower = teks.toLowerCase();
  const rentang: { mulai: number; akhir: number }[] = [];
  for (const k of kata) {
    const cari = k.toLowerCase();
    let dari = 0;
    while (dari <= lower.length - cari.length) {
      const pos = lower.indexOf(cari, dari);
      if (pos < 0) break;
      const sebelum = pos === 0 ? " " : lower[pos - 1];
      const sesudah = pos + cari.length >= lower.length ? " " : lower[pos + cari.length];
      if (!/[a-z0-9']/i.test(sebelum) && !/[a-z0-9']/i.test(sesudah)) {
        if (!rentang.some((r) => pos < r.akhir && pos + cari.length > r.mulai)) rentang.push({ mulai: pos, akhir: pos + cari.length });
      }
      dari = pos + Math.max(cari.length, 1);
    }
  }
  if (rentang.length === 0) return teks;
  rentang.sort((a, b) => a.mulai - b.mulai);
  const hasil: ReactNode[] = [];
  let kursor = 0;
  rentang.forEach((r, i) => {
    if (r.mulai > kursor) hasil.push(teks.slice(kursor, r.mulai));
    hasil.push(<mark key={`${r.mulai}-${i}`} className={kelas}>{teks.slice(r.mulai, r.akhir)}</mark>);
    kursor = r.akhir;
  });
  if (kursor < teks.length) hasil.push(teks.slice(kursor));
  return hasil;
}

function warnaBar(n: number) { return n >= 80 ? "bg-[#2E7D5B]" : n >= 60 ? "bg-[#D4A017]" : "bg-[#B23A32]"; }

export default function EvaluatorCard({
  evaluation, onSpeak, speaking, teksPengguna = ""
}: { evaluation: Evaluation; onSpeak: () => void; speaking: boolean; teksPengguna?: string; }) {
  const score = evaluation.skor_total ?? 0;
  const buruk = score < 60;
  const sedang = score >= 60 && score < 80;
  const b = evaluation.breakdown_skor ?? { etika_posisi: 0, kehalusan_diksi: 0, relevansi_filosofi: 0 };
  const sumbu = [
    { label: "Etika Posisi", nilai: b.etika_posisi, catatan: "Kato Nan Ampek" },
    { label: "Kehalusan Diksi", nilai: b.kehalusan_diksi, catatan: "Budi Bahaso" },
    { label: "Relevansi Filosofi", nilai: b.relevansi_filosofi, catatan: "Alam Takambang" },
  ];
  const salah = evaluation.diff_checker.map((d) => d.kata_salah);
  const benar = evaluation.diff_checker.map((d) => d.saran_benar);
  const merah = "rounded bg-[#ffe1dd] px-1 font-semibold text-[#8f2d25] line-through decoration-[#d66]";
  const hijau = "rounded bg-[#dff3e6] px-1 font-semibold text-[#226b4c]";

  return (
    <section className="rise-in mt-4 overflow-hidden rounded-2xl border border-[#e5d9c9] bg-white card-shadow">
      <div className="flex items-center justify-between border-b border-[#eee4d8] bg-[#fbf7f1] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7A1C1C] text-sm text-white">⚖</span>
          <div>
            <h3 className="font-display text-base font-bold text-[#7A1C1C]">Raso jo Pareso</h3>
            <p className="text-[11px] text-[#8a7a6d]">Cultural Evaluator — umpan balik otomatis</p>
          </div>
        </div>
        <span className="rounded-full bg-[#eee6da] px-3 py-1 text-[10px] font-semibold text-[#6c5b4c]">
          {evaluation.sumber?.includes("Gemini") ? "Mini-RAG + Gemini" : "Mini-RAG + aturan lokal"}
        </span>
      </div>

      <div className="grid gap-5 p-4 sm:grid-cols-[auto_1fr] sm:p-5">
        <div className="flex flex-col items-center gap-2">
          {evaluation.is_teguran_tutur ? <p className="rounded-xl bg-[#fff0ed] p-3 text-sm font-semibold text-[#8f2d25]">Teguran tutur · tanpa skor</p> : <><ScoreRing score={score} /><p className="text-[10px] font-semibold text-[#8a7a6d]">Skor Raso jo Pareso</p></>}
        </div>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1.5 text-xs font-bold text-white ${buruk ? "bg-[#B23A32]" : sedang ? "bg-[#D4A017]" : "bg-[#2E7D5B]"}`}>
              {evaluation.status_etika}: {evaluation.kato_terdeteksi}
            </span>
            <span className="rounded-full border border-[#ded2c2] px-3 py-1.5 text-xs font-semibold text-[#6c5b4c]">
              Target: {evaluation.target_kato}
            </span>
          </div>

          {!evaluation.is_teguran_tutur && <div className="rounded-xl border border-[#e5d9c9] bg-[#fbf7f1] p-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#a0825c]">3-Axis Breakdown</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {sumbu.map((s) => (
                <div key={s.label}>
                  <div className="mb-1 flex items-baseline justify-between">
                    <span className="text-[11px] font-semibold text-[#6c5b4c]">{s.label}</span>
                    <span className="text-[11px] font-bold text-[#7A1C1C]">{s.nilai}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#e8ded2]">
                    <div className={`h-full rounded-full ${warnaBar(s.nilai)}`} style={{ width: `${s.nilai}%` }} />
                  </div>
                  <p className="mt-1 text-[10px] text-[#9a8b7c]">{s.catatan}</p>
                </div>
              ))}
            </div>
          </div>}

          <div className="rounded-xl border border-[#eadfd2] bg-[#fffdfb] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#a0825c]">Cultural Diff-Checker</p>
              <span className="text-[10px] font-semibold text-[#9a8b7c]">merah → hijau</span>
            </div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#9a8b7c]">Teks kamu</p>
            <p className="text-sm leading-relaxed text-[#453a33]">{tandai(teksPengguna || "(teks tidak tersedia)", salah, merah)}</p>
            {evaluation.diff_checker.length > 0 ? (
              <div className="mt-3 space-y-2">
                {evaluation.diff_checker.map((d, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-2 rounded-lg border border-[#eee4d8] bg-white px-2.5 py-2 text-xs">
                    <mark className={merah}>{d.kata_salah}</mark>
                    <span className="font-bold text-[#B88412]">→</span>
                    <mark className={hijau}>{d.saran_benar}</mark>
                    <span className="text-[#7a6a5d]">— {d.alasan}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs font-semibold text-[#2E7D5B]">Diksi sudah santun; tidak ada kata yang perlu diganti.</p>
            )}
          </div>

          <div className="rounded-xl border border-[#e7c98a] bg-[#fff9ea] p-3">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#9a7119]">Saran kalimat Minang</p>
              <button type="button" onClick={onSpeak} className="flex items-center gap-1.5 rounded-full bg-[#7A1C1C] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#8f2323]">
                <span aria-hidden>🔊</span> {speaking ? "Mamacang..." : "Dengarkan"}
              </button>
            </div>
            <p className="font-display text-[15px] font-semibold italic leading-relaxed text-[#5f4618]">
              “{tandai(evaluation.saran_kalimat_minang, benar, hijau)}”
            </p>
          </div>

          <div className="rounded-xl border-l-4 border-[#D4A017] bg-[#faf5ec] p-3">
            <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#9a7119]">Petatah-Petitih (kurasi)</p>
            <p className="font-display text-[15px] font-semibold text-[#6b3f16]">“{evaluation.petatah_petitih}”</p>
          </div>

          {evaluation.catatan && <p className="text-[11px] italic text-[#9a8b7c]">{evaluation.catatan}</p>}
          {evaluation.rujukan && evaluation.rujukan.length > 0 && <p className="text-[10px] text-[#8a7a6d]">Rujukan: {evaluation.rujukan.join(' · ')}</p>}
        </div>
      </div>
    </section>
  );
}

