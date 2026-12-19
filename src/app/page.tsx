<<<<<<< HEAD
"use client";

import { useEffect, useRef } from "react";
import { attachLegacyExperience } from "@/components/legacyExperience";
import { LEGACY_MARKUP } from "@/data/legacyMarkup";

export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    return attachLegacyExperience(rootRef.current);
  }, []);

  return (
    <div
      ref={rootRef}
      className="min-h-screen"
      dangerouslySetInnerHTML={{ __html: LEGACY_MARKUP }}
    />
  );
}
=======
﻿"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SCENARIOS, Scenario } from "@/data/scenarios";
import { KATO_NAN_AMPEK, SUMBER_LOGAT } from "@/data/knowledge";
import type { Evaluation } from "@/app/api/evaluate/route";
import VoiceInput from "@/components/VoiceInput";
import EvaluatorCard from "@/components/EvaluatorCard";
import DapurAI, { PROCESS_STEPS, type ProcessMode } from "@/components/DapurAI";

type Tab = "tanyo" | "latihan" | "bedah";
type Turn = { peran: "karakter" | "kamu"; teks: string; terjemahan?: string };
type TanyoResult = {
  target_kato: string; alasan_kato: string;
  opsi_kalimat: { tipe: string; teks_minang: string; fonetik_baca?: string; arti_indonesia: string }[];
  kosakata_kunci: { kata: string; arti: string; catatan: string }[];
  do_dont?: { lakukan: string[]; hindari: string[] };
  petatah_petitih: { teks: string; makna: string };
  rujukan?: string[];
  sumber?: string;
};
type BedahResult = { ungkapan_asli: string; arti_harfiah: string; makna_tersirat: string; nuansa: string; saran_respons: string; sumber?: string; rujukan_kurasi?: string; rujukan?: string[]; status_kurasi?: string; penjelasan_makna?: string };
type Simpanan = { id: string; teks: string; arti?: string; jenis: "kalimat" | "kosakata"; kato: string; waktu: number };
type ProsesState = { mode: ProcessMode; active: number; phase: "running" | "done"; ms?: number; sumber?: string };

const SAKU_KEY = "katoloka_saku_v1";
const QUICK_CHIPS = [
  "Terima kasih ke Mamak",
  "Minta maaf ke ortu",
  "Padanan gaul → Minang",
  "Wisatawan: Pesan makan di Lapau"
];
const LAWAN = ["Mamak / Orang Tua", "Guru / Tetua", "Kawan Sebaya", "Adik / Kemenakan", "Mintuo / Besan"];
const SALURAN = ["Chat WA", "Lisan Langsung", "Acara Adat"];

const DEMO_AUDIO: Record<string, string> = {
  "Tarimo kasih banyak yo Mak ateh bantuan Mamak ka ambo.": "/audio/demo-terimakasih.mp3",
  "Ampun Mak, sabalun jo sasudahnyo ambo ucapkan tarimo kasih nan indak tahinggo ateh bantuan Mamak ka ambo.": "/audio/demo-terimakasih-halus.mp3",
};

function loadSaku(): Simpanan[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(SAKU_KEY) || localStorage.getItem("rasoai_saku_v1") || "[]");
  } catch { return []; }
}
function saveSaku(items: Simpanan[]) { localStorage.setItem(SAKU_KEY, JSON.stringify(items.slice(0, 60))); }
function durasi(ms?: number) { return typeof ms === "number" ? `${(ms / 1000).toFixed(1)}s` : ""; }

function GlossText({ text, glossary }: { text: string; glossary: { kata: string; arti: string; catatan: string }[] }) {
  const [active, setActive] = useState<string | null>(null);
  if (!glossary.length) return <span>{text}</span>;
  const keys = glossary.map((g) => g.kata).filter(Boolean).sort((a, b) => b.length - a.length);
  const re = new RegExp(`(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  const parts = text.split(re);
  return (
    <span>
      {parts.map((part, i) => {
        const g = glossary.find((x) => x.kata.toLowerCase() === part.toLowerCase());
        if (!g) return <span key={i}>{part}</span>;
        return (
          <span key={i} className="relative inline-block">
            <button type="button" onClick={() => setActive(active === g.kata ? null : g.kata)}
              className="rounded bg-[#fff0c9] px-0.5 font-semibold text-[var(--maroon)] underline decoration-[#D4A017] decoration-dotted underline-offset-2">
              {part}
            </button>
            {active === g.kata && (
              <span className="absolute left-0 top-full z-20 mt-1 w-56 rounded-xl border border-[#e7c98a] bg-[#fffaf0] p-2.5 text-[11px] shadow-lg rise-in">
                <span className="block font-bold text-[var(--maroon)]">{g.kata}</span>
                <span className="block text-[#5f5148]">{g.arti}</span>
                <span className="block mt-1 text-[#8a7a6d] italic">{g.catatan}</span>
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("tanyo");
  const [sakuOpen, setSakuOpen] = useState(false);
  const [saku, setSaku] = useState<Simpanan[]>([]);
  const [toast, setToast] = useState("");
  const [proses, setProses] = useState<ProsesState | null>(null);

  // tanyo
  const [situasi, setSituasi] = useState("");
  const [lawan, setLawan] = useState(LAWAN[0]);
  const [saluran, setSaluran] = useState(SALURAN[0]);
  const [level, setLevel] = useState<"pemula" | "fasih">("pemula");
  const [tanyoLoading, setTanyoLoading] = useState(false);
  const [tanyoMs, setTanyoMs] = useState<number | undefined>();
  const [tanyo, setTanyo] = useState<TanyoResult | null>(null);

  // latihan
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [latihMs, setLatihMs] = useState<number | undefined>();
  const [evaluasi, setEvaluasi] = useState<Evaluation | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const prosesTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // bedah
  const [bedahInput, setBedahInput] = useState("");
  const [bedahLoading, setBedahLoading] = useState(false);
  const [bedahMs, setBedahMs] = useState<number | undefined>();
  const [bedah, setBedah] = useState<BedahResult | null>(null);

  useEffect(() => { setSaku(loadSaku()); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 1800); return () => clearTimeout(t); }, [toast]);
  useEffect(() => () => { prosesTimers.current.forEach(clearTimeout); }, []);

  const showToast = (m: string) => setToast(m);
  const jeda = useCallback((ms: number) => new Promise<void>((resolve) => {
    prosesTimers.current.push(setTimeout(resolve, ms));
  }), []);

  async function jalankanProses<T>(mode: ProcessMode, tugas: () => Promise<T>): Promise<{ data: T; ms: number }> {
    const started = Date.now();
    const sumberDari = (data: T) => (data as { sumber?: string }).sumber;
    setProses({ mode, active: 0, phase: "running" });
    await jeda(320);
    setProses({ mode, active: 1, phase: "running" });
    await jeda(280);
    setProses({ mode, active: 2, phase: "running" });
    const tugasMulai = Date.now();
    let data: T;
    try {
      data = await tugas();
    } catch (err) {
      setProses(null);
      throw err;
    }
    await jeda(Math.max(0, 420 - (Date.now() - tugasMulai)));
    setProses({ mode, active: 3, phase: "running", sumber: sumberDari(data) });
    await jeda(240);
    const ms = Date.now() - started;
    setProses({ mode, active: PROCESS_STEPS[mode].length, phase: "done", ms, sumber: sumberDari(data) });
    await jeda(520);
    setProses(null);
    return { data, ms };
  }
  const speak = useCallback(async (teks: string) => {
    const demo = DEMO_AUDIO[teks];
    if (demo) {
      try {
        const audio = new Audio(demo);
        setSpeaking(true);
        await audio.play();
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => { setSpeaking(false); };
        // fallback if file missing will trigger error; also set timeout guard
        setTimeout(() => { if (audio.paused) setSpeaking(false); }, 4000);
        if (!audio.error) return;
      } catch { /* fallback to TTS */ }
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) { showToast("TTS tidak didukung browser ini."); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(teks);
    u.lang = "id-ID"; u.rate = 0.88;
    const v = window.speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith("id"));
    if (v) u.voice = v;
    u.onstart = () => setSpeaking(true); u.onend = () => setSpeaking(false); u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  }, []);

  const copyText = async (teks: string) => {
    try { await navigator.clipboard.writeText(teks); showToast("Tersalin! Siap ditempel ke WA."); }
    catch { showToast("Gagal menyalin."); }
  };

  const simpan = (item: Omit<Simpanan, "id" | "waktu">) => {
    setSaku((prev) => {
      if (prev.some((p) => p.teks === item.teks && p.jenis === item.jenis)) { showToast("Sudah ada di Saku Adat."); return prev; }
      const next = [{ ...item, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, waktu: Date.now() }, ...prev];
      saveSaku(next); showToast("Disimpan ke Saku Adat.");
      return next;
    });
  };
  const hapusSaku = (id: string) => setSaku((prev) => { const next = prev.filter((p) => p.id !== id); saveSaku(next); return next; });

  const mastery = useMemo(() => {
    const counts: Record<string, number> = { "Kato Mandaki": 0, "Kato Manurun": 0, "Kato Mandata": 0, "Kato Malereng": 0 };
    for (const it of saku) { const k = KATO_NAN_AMPEK.find((x) => it.kato.includes(x.name.replace("Kato ", ""))); if (k) counts[k.name]++; }
    const max = Math.max(5, ...Object.values(counts));
    return KATO_NAN_AMPEK.map((k) => ({ name: k.name.replace("Kato ", ""), count: counts[k.name], pct: Math.round((counts[k.name] / max) * 100) }));
  }, [saku]);

  async function submitTanyo() {
    if (!situasi.trim() || tanyoLoading) return;
    setTanyoLoading(true); setTanyo(null); setTanyoMs(undefined);
    try {
      const { data, ms } = await jalankanProses("tanyo", async () => {
        const res = await fetch("/api/tanyo-momen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ situasi, lawanBicara: lawan, saluran, level }) });
        return (await res.json()) as TanyoResult;
      });
      setTanyo(data); setTanyoMs(ms);
    } catch { showToast("Gagal memuat saran. Coba lagi."); } finally { setTanyoLoading(false); }
  }

  async function submitBedah() {
    if (!bedahInput.trim() || bedahLoading) return;
    setBedahLoading(true); setBedah(null); setBedahMs(undefined);
    try {
      const { data, ms } = await jalankanProses("bedah", async () => {
        const res = await fetch("/api/bedah-pituah", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ teks: bedahInput }) });
        return (await res.json()) as BedahResult;
      });
      setBedah(data); setBedahMs(ms);
    } catch { showToast("Gagal membedah. Coba lagi."); } finally { setBedahLoading(false); }
  }

  const giliran = turns.filter((t) => t.peran === "kamu").length;
  const bukaSkenario = (s: Scenario) => {
    setScenario(s);
    setTurns([{ peran: "karakter", teks: s.openingLine, terjemahan: s.openingTranslation }]);
    setInput(""); setEvaluasi(null); setTab("latihan");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const fokusTeks = useCallback(() => { textRef.current?.focus(); textRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, []);

  async function kirimLatihan(pesanOverride?: string) {
    const pesan = (pesanOverride ?? input).trim();
    if (!pesan || !scenario || loading) return;
    if (giliran >= scenario.maxTurns) return;
    setInput(""); setLoading(true); setEvaluasi(null); setLatihMs(undefined);
    try {
      const { data, ms } = await jalankanProses("latihan", async () => {
        const res = await fetch("/api/evaluate", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pesan, target: scenario.targetKato, lawanBicara: scenario.lawanBicara, situasi: scenario.situasi, persona: scenario.characterPersona, contohJawabanBaik: scenario.suggestedResponses[0], contohBalasanBaik: scenario.balasanBaik, contohBalasanBuruk: scenario.balasanBuruk }) });
        return (await res.json()) as Evaluation;
      });
      setEvaluasi(data); setLatihMs(ms);
      setTurns((t) => [...t, { peran: "kamu", teks: pesan }, { peran: "karakter", teks: data.balasan_karakter }]);
      setTimeout(() => chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" }), 80);
    } catch { setInput(pesan); showToast("Gagal menilai. Coba lagi."); } finally { setLoading(false); }
  }

  const teksTerakhir = [...turns].reverse().find((t) => t.peran === "kamu")?.teks || "";

  return (
    <main className="min-h-screen text-[var(--ink)]">
      <div className="songket-pattern pointer-events-none fixed inset-0 opacity-60" aria-hidden />
      {toast && <div className="fixed top-20 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#1E1E1E] px-4 py-2 text-xs font-semibold text-white shadow-lg rise-in">{toast}</div>}

      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[#f8f5f0]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <button type="button" onClick={() => { setTab("tanyo"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="flex items-center gap-3 text-left">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--maroon)] font-display text-lg font-bold text-[#D4A017] shadow-md">K</span>
            <span>
              <span className="block font-display text-lg font-bold leading-none text-[var(--maroon)]">KatoLoka</span>
              <span className="block text-[10px] tracking-[0.12em] text-[#8a7a6d]">MAMAK DIGITAL · KAWAN BARAJA</span>
            </span>
          </button>
          <button type="button" onClick={() => setSakuOpen(true)} className="btn-ghost flex items-center gap-2 rounded-full px-4 py-2">
            <span aria-hidden>📚</span> Saku Adat <span className="rounded-full bg-[var(--maroon)] px-1.5 py-0.5 text-[10px] text-white">{saku.length}</span>
          </button>
        </div>
        <div className="mx-auto max-w-5xl px-4 pb-2">
          <div className="flex gap-1 overflow-x-auto rounded-2xl border border-[var(--line)] bg-white/70 p-1 shadow-sm">
            {([["tanyo", "Tanyo Momen"], ["latihan", "Latihan / Diff-Checker"], ["bedah", "Bedah Pituah"]] as [Tab, string][]).map(([k, label]) => (
              <button key={k} type="button" onClick={() => setTab(k)}
                className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold transition ${tab === k ? "bg-[var(--maroon)] text-white shadow-sm" : "text-[#7a6a5d] hover:bg-[#f7f1e8] hover:text-[#4a3a30]"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="relative mx-auto max-w-5xl px-4 py-6 sm:py-8">
        {tab === "tanyo" && (
          <section className="space-y-5">
            <div className="surface relative overflow-hidden rounded-3xl p-6 sm:p-7">
              <span className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(212,160,23,0.14),transparent_70%)]" aria-hidden />
              <div className="relative flex flex-wrap items-start justify-between gap-3">
                <p className="eyebrow">Tanyo Momen · Utilitas instan</p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-[#f3f7f4] px-2.5 py-1 text-[10px] font-bold text-[#2e6a53]">Tanpa login</span>
                  <span className="rounded-full bg-[#fff4d9] px-2.5 py-1 text-[10px] font-bold text-[#8a6410]">Kurasi LKAAM/BAM</span>
                </div>
              </div>
              <h1 className="relative mt-3 font-display text-2xl font-bold text-[var(--maroon)] sm:text-3xl">Apo nan nio sanak sampaikan?</h1>
              <p className="relative mt-2 max-w-2xl text-sm leading-relaxed text-[#6c5b4c]">Ceritakan momennya. KatoLoka menyusun dua pilihan tutur Minang yang sopan dan pas dengan lawan bicara. <span className="text-[#8a7a6d]">Ada preset untuk wisatawan juga.</span></p>

              <div className="relative mt-5 flex flex-wrap gap-2">
                {QUICK_CHIPS.map((c) => (
                  <button key={c} type="button" onClick={() => { setSituasi(c); if (c.includes("Wisatawan")) { setLawan("Kawan Sebaya"); setSaluran("Lisan Langsung"); } }}
                    className={`chip ${c.startsWith("Wisatawan") ? "border-[#d7e7dc] bg-[#f3faf6] text-[#2e6a53]" : ""}`}>{c}</button>
                ))}
              </div>

              <label className="mt-4 block">
                <span className="quiet-label text-[11px]">Situasi / yang ingin disampaikan</span>
                <textarea value={situasi} onChange={(e) => setSituasi(e.target.value)} rows={3} placeholder="Contoh: Saya mau bilang terima kasih ke Mamak karena sudah bantu biaya sekolah..."
                  className="field mt-2 resize-none" />
              </label>

              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="quiet-label text-[11px]">Lawan bicara</span>
                  <select value={lawan} onChange={(e) => setLawan(e.target.value)} className="field mt-2 text-sm">
                    {LAWAN.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="quiet-label text-[11px]">Saluran</span>
                  <select value={saluran} onChange={(e) => setSaluran(e.target.value)} className="field mt-2 text-sm">
                    {SALURAN.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <div className="block">
                  <span className="quiet-label text-[11px]">Level tampilan</span>
                  <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl bg-[#efe6d9] p-1">
                    {(["pemula", "fasih"] as const).map((lv) => (
                      <button key={lv} type="button" onClick={() => setLevel(lv)} className={`rounded-lg px-3 py-2.5 text-xs font-bold transition ${level === lv ? "bg-[var(--maroon)] text-white shadow-sm" : "text-[#7a6a5d]"}`}>
                        {lv === "pemula" ? "Pemula" : "Fasih"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button type="button" onClick={submitTanyo} disabled={!situasi.trim() || tanyoLoading}
                className="btn-primary mt-4 w-full">
                {tanyoLoading ? "Mamak sadang manyusun kato..." : "Carikan Kalimat Sopan"}
              </button>
            </div>


            {tanyo && (
              <div className="rise-in space-y-4">
                <div className="rounded-2xl border border-[#e3cf9c] bg-[#fffaf0] p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="eyebrow">Hasil kurasi</span>
                    {!!tanyoMs && <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#2e7d5b]">Selesai · {durasi(tanyoMs)}</span>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--maroon)] px-3 py-1 text-[11px] font-bold text-white">{tanyo.target_kato}</span>
                    <span className="rounded-full bg-[#f4e6b8] px-2.5 py-1 text-[10px] font-bold text-[#7a5a10]">Badge Kato Nan Ampek</span>
                    <span className="text-xs text-[#6c5b4c]">{tanyo.alasan_kato}</span>
                  </div>
                </div>

                {tanyo.opsi_kalimat.map((opsi, i) => (
                  <div key={i} className="surface rounded-2xl p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#9a7119]">{opsi.tipe}</p>
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => copyText(opsi.teks_minang)} className="rounded-lg border border-[#e3d6c5] px-2.5 py-1.5 text-[11px] font-semibold text-[#6c5b4c] hover:bg-[#f7f1e8]">Salin WA</button>
                        <button type="button" onClick={() => speak(opsi.teks_minang)} className="rounded-lg border border-[#e3d6c5] px-2.5 py-1.5 text-[11px] font-semibold text-[#6c5b4c] hover:bg-[#f7f1e8]">Audio Contoh</button>
                      </div>
                    </div>
                    <p className="font-display text-[17px] leading-relaxed text-[#4a2d24]">
                      <GlossText text={opsi.teks_minang} glossary={tanyo.kosakata_kunci} />
                    </p>
                    {level === "pemula" && opsi.fonetik_baca && (
                      <p className="mt-2 rounded-lg bg-[#f8f2e8] px-3 py-2 text-[12px] text-[#6d5a3a]"><span className="font-bold text-[#9a7119]">Fonetik baca: </span>{opsi.fonetik_baca}</p>
                    )}
                    <p className="mt-2 border-t border-[#eee4d8] pt-2 text-xs italic text-[#8a7a6d]">{opsi.arti_indonesia}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" onClick={() => simpan({ teks: opsi.teks_minang, arti: opsi.arti_indonesia, jenis: "kalimat", kato: tanyo.target_kato })}
                        className="rounded-lg bg-[#f4ede3] px-3 py-1.5 text-[11px] font-bold text-[var(--maroon)] hover:bg-[#efe4d2]">+ Simpan ke Saku Adat</button>
                      <button type="button" onClick={() => { setInput(opsi.teks_minang); setTab("latihan"); showToast("Kalimat dimuat ke Latihan. Pilih skenario lalu kirim."); }}
                        className="rounded-lg bg-[#eef7f1] px-3 py-1.5 text-[11px] font-bold text-[#2E7D5B] hover:bg-[#e2f1e7]">Latih Kalimat Ini</button>
                    </div>
                  </div>
                ))}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#d8e8dd] bg-[#f6fbf8] p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#2E7D5B]">Do (Lakukan)</p>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#3f5f50]">
                      {(tanyo.do_dont?.lakukan || []).map((d, i) => <li key={i}>• {d}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-2xl border border-[#f0d6d3] bg-[#fff8f7] p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#B23A32]">Don&apos;t (Hindari)</p>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#7a4a46]">
                      {(tanyo.do_dont?.hindari || []).map((d, i) => <li key={i}>• {d}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--line)] bg-white p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#a0825c]">Kosakata kunci (klik untuk arti / simpan)</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {tanyo.kosakata_kunci.map((k, i) => (
                      <button key={i} type="button" onClick={() => simpan({ teks: k.kata, arti: `${k.arti} - ${k.catatan}`, jenis: "kosakata", kato: tanyo.target_kato })}
                        className="group rounded-xl border border-[var(--line)] bg-[#fdfaf6] px-3 py-2 text-left hover:border-[#D4A017]">
                        <span className="block text-sm font-bold text-[var(--maroon)]">{k.kata}</span>
                        <span className="block text-[11px] text-[#6c5b4c]">{k.arti}</span>
                        <span className="mt-0.5 block text-[10px] text-[#9a8b7c] group-hover:text-[#B88412]">+ simpan</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border-l-4 border-[#D4A017] bg-[#faf5ec] p-4">
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#9a7119]">Petatah-Petitih (kurasi)</p>
                  <p className="font-display text-[16px] font-semibold text-[#6b3f16]">&quot;{tanyo.petatah_petitih.teks}&quot;</p>
                  <p className="mt-1 text-xs text-[#7a6a5d]">{tanyo.petatah_petitih.makna}</p>
                  <p className="mt-2 text-[10px] text-[#8a7a6d]">Sumber: {tanyo.sumber}</p>
                  {tanyo.rujukan && <p className="mt-1 text-[10px] text-[#8a7a6d]">Rujukan: {tanyo.rujukan.join(" · ")}</p>}
                </div>
              </div>
            )}
          </section>
        )}
        {tab === "latihan" && (
          <section className="space-y-5">
            {!scenario && (
              <div className="surface rounded-3xl p-6 sm:p-7">
                <p className="eyebrow text-[11px]">Latihan / Diff-Checker (Wow Factor)</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[var(--maroon)]">Baraja Sabalun Turun ka Medan Nan Bapaneh</h2>
                <p className="mt-2 text-sm text-[#6c5b4c]">Pilih skenario (1 giliran dramatis), balas sebagai kemenakan (ketik atau suara). KatoLoka akan menilai Skor Raso jo Pareso + Diff-Checker merah→hijau.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {SCENARIOS.map((s) => (
                    <button key={s.id} type="button" onClick={() => bukaSkenario(s)} className="group flex flex-col rounded-2xl border border-[var(--line)] bg-[#fdfaf6] p-4 text-left transition hover:-translate-y-0.5 hover:border-[#D4A017] hover:shadow-md">
                      <div className="flex items-start justify-between">
                        <span className="text-2xl" aria-hidden>{s.icon}</span>
                        <span className="rounded-full bg-[#f7efe4] px-2.5 py-1 text-[10px] font-bold text-[var(--maroon)]">{s.tingkat}</span>
                      </div>
                      <h3 className="mt-2 font-display text-base font-bold text-[#4a2d24] group-hover:text-[var(--maroon)]">{s.title}</h3>
                      <p className="mt-1 text-xs text-[#8a7a6d]">{s.subtitle}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-[#eef7f1] px-2 py-1 text-[10px] font-semibold text-[#2e7d5b]">{s.targetKato}</span>
                        <span className="rounded-full bg-[#f4ede3] px-2 py-1 text-[10px] font-semibold text-[#7a6a5d]">{s.lawanBicara.split("(")[0].trim()}</span>
                        {s.maxTurns === 1 && <span className="rounded-full bg-[#fff0c9] px-2 py-1 text-[10px] font-semibold text-[#9a7119]">1 giliran demo</span>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {scenario && (
              <div className="space-y-4">
                <button type="button" onClick={() => { setScenario(null); setEvaluasi(null); }} className="text-xs font-bold text-[var(--maroon)] hover:underline">← Pilih skenario lain</button>
                <div className="surface rounded-2xl p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7efe4] text-2xl">{scenario.icon}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-bold text-[var(--maroon)]">{scenario.title}</h2>
                        <span className="rounded-full bg-[#eef7f1] px-2 py-0.5 text-[10px] font-bold text-[#2e7d5b]">Target: {scenario.targetKato}</span>
                      </div>
                      <p className="text-xs text-[#8a7a6d]">{scenario.lawanBicara} · Giliran {giliran}/{scenario.maxTurns}</p>
                    </div>
                  </div>
                  <p className="mt-3 rounded-xl bg-[#fbf7f1] px-3 py-2 text-xs text-[#6c5b4c]">{scenario.situasi}</p>
                  <p className="mt-2 text-[11px] text-[#8a7a6d]"><span className="font-semibold text-[#7a6a5d]">Fokus belajar:</span> {scenario.tujuanBelajar}</p>
                </div>

                <div className="surface rounded-2xl">
                  <div ref={chatRef} className="max-h-[45vh] min-h-[200px] space-y-4 overflow-y-auto bg-[#fffdfb] p-4">
                    {turns.map((t, i) => (
                      <div key={i} className={`rise-in flex ${t.peran === "kamu" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${t.peran === "kamu" ? "rounded-br-sm bg-[var(--maroon)] text-white" : "rounded-bl-sm border border-[var(--line)] bg-white"}`}>
                          <p className={`text-[10px] font-bold uppercase tracking-wider ${t.peran === "kamu" ? "text-[#e9c26a]" : "text-[#B88412]"}`}>{t.peran === "kamu" ? "Kamu (kemenakan)" : scenario.lawanBicara.split("(")[0]}</p>
                          <p className={`mt-1 text-[15px] leading-relaxed ${t.peran === "kamu" ? "" : "font-display text-[#4a2d24]"}`}>{t.teks}</p>
                          {t.terjemahan && <p className={`mt-2 border-t pt-2 text-xs italic ${t.peran === "kamu" ? "border-white/20 text-white/75" : "border-[#eee4d8] text-[#8a7a6d]"}`}>{t.terjemahan}</p>}
                        </div>
                      </div>
                    ))}
                    {loading && <div className="flex justify-start"><div className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-xs text-[#8a7a6d] animate-pulse">Mamak sadang manimbang raso jo pareso...</div></div>}
                  </div>

                  <div className="border-t border-[#eee4d8] bg-[#fbf7f1] p-4">
                    {giliran >= scenario.maxTurns ? (
                      <div className="rounded-xl bg-[#fffaf0] border border-[#e7c98a] p-4 text-center">
                        <p className="font-display text-lg font-bold text-[var(--maroon)]">Sesi selesai</p>
                        <p className="mt-1 text-xs text-[#6c5b4c]">Sanak alah baraja {scenario.maxTurns} giliran. Lihat Skor Raso jo Pareso & diff-checker di bawah.</p>
                        <button type="button" onClick={() => bukaSkenario(scenario)} className="mt-3 rounded-lg bg-[var(--maroon)] px-4 py-2 text-xs font-bold text-white">Ulangi Skenario</button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-2">
                          {scenario.suggestedResponses.map((s, i) => (
                            <button key={i} type="button" onClick={() => setInput(s)} className="chip text-[10px] text-[#6c5b4c] hover:bg-[#fff8e6]">
                              {i === 0 ? "Coba: jawaban kurang pas" : "Coba: jawaban sopan"}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-start gap-3">
                          <VoiceInput onResult={(teks) => setInput(teks)} onFallback={fokusTeks} disabled={loading} />
                          <div className="flex-1">
                            <textarea ref={textRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); kirimLatihan(); } }}
                              rows={2} disabled={loading} placeholder="Ketik balasan Minang... (atau pakai mikrofon)"
                              className="field resize-none disabled:opacity-60" />
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <p className="text-[10px] text-[#8a7a6d]">Hasil suara masuk ke sini - cek dulu lalu kirim.</p>
                              <button type="button" onClick={() => kirimLatihan()} disabled={!input.trim() || loading}
                                className="btn-primary">{loading ? "Menilai..." : "Kirim & Nilai"}</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>


                {evaluasi && (
                  <div className="space-y-3">
                    <EvaluatorCard evaluation={evaluasi} onSpeak={() => speak(evaluasi.saran_kalimat_minang)} speaking={speaking} teksPengguna={teksTerakhir} />
                    <div className="flex flex-wrap items-center gap-2">
                      {!!latihMs && <span className="rounded-full bg-[#dff3e6] px-3 py-2 text-[10px] font-bold text-[#226b4c]">Selesai · {durasi(latihMs)}</span>}
                      <button type="button" onClick={() => simpan({ teks: evaluasi.saran_kalimat_minang, arti: "Kalimat saran dari evaluator", jenis: "kalimat", kato: evaluasi.target_kato })} className="rounded-lg bg-[#f4ede3] px-3 py-2 text-[11px] font-bold text-[var(--maroon)]">+ Simpan saran ke Saku Adat</button>
                      <button type="button" onClick={() => copyText(evaluasi.saran_kalimat_minang)} className="rounded-lg border border-[#e3d6c5] bg-white px-3 py-2 text-[11px] font-bold text-[#6c5b4c]">Salin saran</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {tab === "bedah" && (
          <section className="space-y-5">
            <div className="surface rounded-3xl p-6 sm:p-7">
              <p className="eyebrow text-[11px]">Bedah Pituah - Pahami Makna Tersirat</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[var(--maroon)]">Apo makna di baliak kato tu?</h2>
              <p className="mt-2 text-sm text-[#6c5b4c]">Tempel pesan WA dari urang tuo, atau petatah-petitih yang kamu dengar. KatoLoka akan bedah makna, nuansa, dan saran respons sopan.</p>
              <label className="mt-4 block">
                <span className="quiet-label text-[11px]">Ungkapan / pesan adat</span>
                <textarea value={bedahInput} onChange={(e) => setBedahInput(e.target.value)} rows={4} placeholder='Contoh: "Anak dipangku kamanakan dibimbiang" atau pesan WA dari Mamak...'
                  className="field mt-2 resize-none" />
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Anak dipangku kamanakan dibimbiang", "Bajalan paliharo kaki, bakato paliharo lidah", "Alun takilek alah takalam"].map((c) => (
                  <button key={c} type="button" onClick={() => setBedahInput(c)} className="chip text-[10px] text-[#6c5b4c] hover:bg-[#fff8e6]">{c.slice(0, 42)}...</button>
                ))}
              </div>
              <button type="button" onClick={submitBedah} disabled={!bedahInput.trim() || bedahLoading}
                className="btn-primary mt-4 w-full">
                {bedahLoading ? "Mamak sadang mambedah..." : "Bedah Makna Pituah"}
              </button>
            </div>


            {bedah && (
              <div className="surface rise-in rounded-2xl p-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#a0825c]">Ungkapan asli</p>
                    {!!bedahMs && <span className="rounded-full bg-[#dff3e6] px-2.5 py-1 text-[10px] font-bold text-[#226b4c]">Selesai · {durasi(bedahMs)}</span>}
                  </div>
                  <p className="mt-1 font-display text-lg font-semibold text-[#4a2d24]">&quot;{bedah.ungkapan_asli}&quot;</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#fbf7f1] p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#a0825c]">Arti harfiah</p>
                    <p className="mt-1 text-sm text-[#5f5148]">{bedah.arti_harfiah}</p>
                  </div>
                  <div className="rounded-xl bg-[#eef7f1] p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#2E7D5B]">Nuansa</p>
                    <p className="mt-1 text-sm font-semibold text-[#2e5f4a]">{bedah.nuansa}</p>
                  </div>
                </div>
                <div className="rounded-xl border-l-4 border-[#7A1C1C] bg-[#fdf7f6] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--maroon)]">Makna tersirat</p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${bedah.status_kurasi?.includes("cocok") ? "bg-[#dff3e6] text-[#226b4c]" : "bg-[#fff0c9] text-[#9a7119]"}`}>{bedah.status_kurasi ? (bedah.status_kurasi.includes("cocok") ? "TERKUNCI KURASI" : "DI LUAR KURASI") : ""}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#5a3a36]">{bedah.makna_tersirat}</p>
                  {bedah.rujukan_kurasi && (
                    <p className="mt-2 border-t border-[#f0dcda] pt-2 text-[10px] text-[#9a8b7c]">
                      Rujukan kurasi: <span className="font-display italic text-[var(--maroon)]">&quot;{bedah.rujukan_kurasi}&quot;</span>
                    </p>
                  )}
                </div>
                {bedah.penjelasan_makna && (
                  <div className="rounded-xl border border-[#d8e8dd] bg-[#f3faf6] p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#2E7D5B]">Keterangan makna tersirat</p>
                    <p className="mt-1 text-sm leading-relaxed text-[#3d5c4c]">{bedah.penjelasan_makna}</p>
                  </div>
                )}
                <div className="rounded-xl border border-[#e7c98a] bg-[#fff9ea] p-3">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#9a7119]">Saran respons sopan</p>
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => copyText(bedah.saran_respons)} className="rounded-lg border border-[#e3d6c5] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#6c5b4c]">Salin</button>
                      <button type="button" onClick={() => speak(bedah.saran_respons)} className="rounded-lg border border-[#e3d6c5] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#6c5b4c]">Dengar</button>
                    </div>
                  </div>
                  <p className="font-display text-[16px] italic leading-relaxed text-[#5f4618]">&quot;{bedah.saran_respons}&quot;</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => simpan({ teks: bedah.saran_respons, arti: bedah.makna_tersirat, jenis: "kalimat", kato: "Kato Mandaki" })} className="rounded-lg bg-[#f4ede3] px-3 py-1.5 text-[11px] font-bold text-[var(--maroon)]">+ Simpan ke Saku Adat</button>
                    <p className="self-center text-[10px] text-[#8a7a6d]">Sumber: {bedah.sumber || "Aturan kurasi lokal"}</p>
                  </div>
                  {bedah.rujukan && <p className="mt-2 text-[10px] text-[#8a7a6d]">Rujukan: {bedah.rujukan.join(" · ")}</p>}
                </div>
              </div>
            )}
          </section>
        )}

        <footer className="mt-10 rounded-2xl border border-[var(--line)] bg-white/70 p-4 text-[11px] leading-relaxed text-[#7a6a5d]">
          <p className="font-semibold text-[#6c5b4c]">Catatan budaya & privasi</p>
          <p className="mt-1">KatoLoka adalah alat bantu belajar. Validasi akhir tetap pada Niniak Mamak, urang tuo, dan rujukan adat (LKAAM/BAM). Input suara diproses oleh layanan Speech-to-Text browser/penyedia; jangan masukkan data pribadi sensitif.</p>
          <p className="mt-1">Rujukan logat dan gaya bahasa Minang: <a href={SUMBER_LOGAT.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--maroon)] underline">{SUMBER_LOGAT.judul}</a>.</p>
        </footer>
      </div>

      {sakuOpen && (
        <div className="fixed inset-0 z-40">
          <button type="button" aria-label="Tutup" className="absolute inset-0 bg-[#1e1e1e]/35" onClick={() => setSakuOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto border-l border-[var(--line)] bg-[#f8f5f0] p-5 shadow-2xl rise-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow text-[11px]">Saku Adat</p>
                <h2 className="font-display text-2xl font-bold text-[var(--maroon)]">Kalimat & Kosakatamu</h2>
                <p className="mt-1 text-xs text-[#8a7a6d]">Tersimpan di perangkat ini (localStorage). Bisa dibawa ke percakapan nyata.</p>
              </div>
              <button type="button" onClick={() => setSakuOpen(false)} className="rounded-lg border border-[#dccdb8] px-3 py-2 text-xs font-bold text-[#6c5b4c]">Tutup</button>
            </div>

            <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#a0825c]">Penguasaan Kato Nan Ampek</p>
              <div className="mt-3 space-y-2.5">
                {mastery.map((m) => (
                  <div key={m.name}>
                    <div className="mb-1 flex justify-between text-[11px]"><span className="font-semibold text-[#5f5148]">{m.name}</span><span className="font-bold text-[var(--maroon)]">{m.count}</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#eee4d8]"><div className="h-full rounded-full bg-[#D4A017]" style={{ width: `${m.pct}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {saku.length === 0 && <p className="rounded-xl border border-dashed border-[#dccdb8] bg-white p-4 text-sm text-[#8a7a6d]">Belum ada simpanan. Tekan &quot;+ Simpan ke Saku Adat&quot; pada kalimat/kosakata.</p>}
              {saku.map((it) => (
                <div key={it.id} className="rounded-xl border border-[var(--line)] bg-white p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-[#f7efe4] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#8a6a3f]">{it.jenis} · {it.kato}</span>
                      <p className="mt-1 text-sm font-semibold text-[#4a2d24]">{it.teks}</p>
                      {it.arti && <p className="mt-0.5 text-[11px] text-[#7a6a5d]">{it.arti}</p>}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button type="button" onClick={() => copyText(it.teks)} className="rounded-md border border-[#e3d6c5] px-2 py-1 text-[10px] font-bold text-[#6c5b4c]">Salin</button>
                      <button type="button" onClick={() => hapusSaku(it.id)} className="rounded-md border border-[#f0d6d3] px-2 py-1 text-[10px] font-bold text-[#B23A32]">Hapus</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      <DapurAI
        mode={proses?.mode ?? "tanyo"}
        open={!!proses}
        active={proses?.active ?? 0}
        phase={proses?.phase}
        ms={proses?.ms}
        sumber={proses?.sumber}
      />
    </main>
  );
}

>>>>>>> master
