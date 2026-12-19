"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type SpeechResultItem = { isFinal: boolean; 0: { transcript: string } };
type SpeechResultLike = { results: ArrayLike<SpeechResultItem> };
type SpeechErrorLike = { error: string };
type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechResultLike) => void) | null;
  onerror: ((e: SpeechErrorLike) => void) | null;
  onend: (() => void) | null;
};

const WARNING_MS = 1200;
<<<<<<< HEAD
const NO_SPEECH_MS = 5000;
=======
const NO_SPEECH_MS = 3500;
>>>>>>> master
const SILENCE_MS = 1000;
const MIN_RECORD_MS = 700;
const MAX_RECORD_MS = 30000;
const RESTART_DELAY_MS = 120;

function getRecognition(): RecognitionLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => RecognitionLike;
    webkitSpeechRecognition?: new () => RecognitionLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export default function VoiceInput({
  onResult,
  onFallback,
  disabled
}: {
  onResult: (text: string) => void;
  onFallback: () => void;
  disabled?: boolean;
}) {
  const [listening, setListening] = useState(false);
  const [preview, setPreview] = useState("");
  const [supported, setSupported] = useState(true);
  const [status, setStatus] = useState("Ketuk untuk bicara");
  const [warning, setWarning] = useState("");

  const recognitionRef = useRef<RecognitionLike | null>(null);
  const activeRef = useRef(false);
  const stoppingRef = useRef(false);
  const finalRef = useRef("");
  const finalCountRef = useRef(0);
  const transcriptRef = useRef("");
  const startedAtRef = useRef(0);
  const lastSpeechAtRef = useRef(0);
  const restartRef = useRef(0);
  const startRetryRef = useRef(0);
  const langRef = useRef("id-ID");
  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noSpeechTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onResultRef = useRef(onResult);
  const onFallbackRef = useRef(onFallback);

  useEffect(() => { onResultRef.current = onResult; }, [onResult]);
  useEffect(() => { onFallbackRef.current = onFallback; }, [onFallback]);
  useEffect(() => { setSupported(!!getRecognition()); }, []);

  const clearTimers = useCallback(() => {
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (noSpeechTimerRef.current) clearTimeout(noSpeechTimerRef.current);
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (maxTimerRef.current) clearTimeout(maxTimerRef.current);
    warningTimerRef.current = null;
    noSpeechTimerRef.current = null;
    silenceTimerRef.current = null;
    maxTimerRef.current = null;
  }, []);

  useEffect(() => () => {
    activeRef.current = false;
    clearTimers();
    try { recognitionRef.current?.stop(); } catch {}
  }, [clearTimers]);

  function deliverFallback(pesan = "Mikrofon belum menangkap suara — silakan diketik") {
    clearTimers();
    activeRef.current = false;
    stoppingRef.current = true;
    try { recognitionRef.current?.stop(); } catch {}
    recognitionRef.current = null;
    setListening(false);
    setPreview("");
    setWarning("");
    setStatus(pesan);
    onFallbackRef.current();
  }

  function finalize(kirim = true) {
    if (!activeRef.current) return;
    stoppingRef.current = true;
    clearTimers();
    try { recognitionRef.current?.stop(); } catch {}
    recognitionRef.current = null;
    activeRef.current = false;
    setListening(false);
    setWarning("");

    const teks = transcriptRef.current.trim();
    setPreview("");
    if (teks && kirim) {
      setStatus("Teks siap — periksa lalu kirim");
      onResultRef.current(teks);
    } else if (kirim) {
      setStatus("Belum ada teks — coba lagi atau ketik");
      onFallbackRef.current();
    }
  }

  function scheduleSilence() {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    const sejakSuaraTerakhir = Date.now() - lastSpeechAtRef.current;
    const sejakMulai = Date.now() - startedAtRef.current;
    const jeda = Math.max(SILENCE_MS - sejakSuaraTerakhir, MIN_RECORD_MS - sejakMulai, 250);
    silenceTimerRef.current = setTimeout(() => finalize(true), jeda);
  }

  function handleResult(e: SpeechResultLike) {
    const finalSesi: string[] = [];
    let interimText = "";

    for (let i = 0; i < e.results.length; i += 1) {
      const r = e.results[i];
      const t = r[0]?.transcript || "";
      if (r.isFinal) finalSesi.push(t);
      else interimText += `${t} `;
    }

    const finalBaru = finalSesi.slice(finalCountRef.current);
    finalCountRef.current = finalSesi.length;
    if (finalBaru.length > 0) {
      finalRef.current = [finalRef.current, ...finalBaru]
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
    }

    const gabung = [finalRef.current, interimText.trim()]
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    transcriptRef.current = gabung;
    setPreview(gabung);

    if (gabung) {
      lastSpeechAtRef.current = Date.now();
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      if (noSpeechTimerRef.current) clearTimeout(noSpeechTimerRef.current);
      setWarning("");
      setStatus("Mendengar... ketuk lagi bila selesai");
      scheduleSilence();
    }
  }

  function handleError(e: SpeechErrorLike) {
    if (e.error === "aborted") return;

    if (e.error === "no-speech") {
      if (transcriptRef.current) finalize(true);
      else deliverFallback("Belum terdengar suara — dekatkan mikrofon atau ketik saja");
      return;
    }

    if (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture") {
      setSupported(false);
      deliverFallback("Izin mikrofon ditolak/tidak tersedia — pakai kolom teks");
      return;
    }

    if (e.error === "network") {
      if (transcriptRef.current) {
        setStatus("Jaringan STT melambat — teks sudah tertangkap");
        finalize(true);
      } else {
        deliverFallback("Jaringan STT terganggu — pakai kolom teks");
      }
      return;
    }

    if (e.error === "language-not-supported" && langRef.current === "id-ID") {
      langRef.current = "id";
      stoppingRef.current = true;
      try { recognitionRef.current?.stop(); } catch {}
      recognitionRef.current = null;
      setStatus("Mengganti model bahasa...");
      setTimeout(() => {
        if (activeRef.current) {
          stoppingRef.current = false;
          startRecognition();
        }
      }, RESTART_DELAY_MS);
      return;
    }

    setStatus("Mikrofon bermasalah — kolom teks tetap bisa dipakai");
  }

  function handleEnd() {
    recognitionRef.current = null;
    if (!activeRef.current || stoppingRef.current) return;
    if (Date.now() - startedAtRef.current >= MAX_RECORD_MS) {
      finalize(true);
      return;
    }

    restartRef.current += 1;
    if (restartRef.current > 8) {
      finalize(true);
      return;
    }

    finalCountRef.current = 0;
    setStatus("Menyambung dengar...");
    setTimeout(() => {
      if (activeRef.current && !stoppingRef.current) startRecognition();
    }, RESTART_DELAY_MS);
  }

  function startRecognition() {
    const rec = getRecognition();
    if (!rec) {
      setSupported(false);
      deliverFallback("Browser ini tidak mendukung STT — pakai Chrome/Edge atau kolom teks");
      return;
    }

    rec.lang = langRef.current;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onresult = handleResult;
    rec.onerror = handleError;
    rec.onend = handleEnd;
    recognitionRef.current = rec;
    setListening(true);

    try {
      rec.start();
      startRetryRef.current = 0;
    } catch {
      if (startRetryRef.current < 3) {
        startRetryRef.current += 1;
        stoppingRef.current = true;
        try { rec.stop(); } catch {}
        recognitionRef.current = null;
        setStatus("Menyiapkan mikrofon...");
        setTimeout(() => {
          if (activeRef.current) {
            stoppingRef.current = false;
            startRecognition();
          }
        }, 250);
      } else {
        setSupported(false);
        deliverFallback("Mikrofon sedang dipakai aplikasi lain — tutup lalu coba lagi, atau ketik");
      }
    }
  }

  function start() {
    if (disabled || activeRef.current) return;
    activeRef.current = true;
    stoppingRef.current = false;
    finalRef.current = "";
    finalCountRef.current = 0;
    transcriptRef.current = "";
    restartRef.current = 0;
    startRetryRef.current = 0;
    langRef.current = "id-ID";
    startedAtRef.current = Date.now();
    lastSpeechAtRef.current = Date.now();
    setPreview("");
    setWarning("");
    setStatus("Mendengar... bicara sampai selesai");
    startRecognition();
    if (!activeRef.current) return;

    warningTimerRef.current = setTimeout(() => {
      if (activeRef.current && !transcriptRef.current) {
        setWarning("Belum ada suara. Periksa izin mikrofon & koneksi internet.");
      }
    }, WARNING_MS);

    noSpeechTimerRef.current = setTimeout(() => {
      if (activeRef.current && !transcriptRef.current) {
        deliverFallback("Belum menangkap suara — ketik saja atau coba lagi");
      }
    }, NO_SPEECH_MS);

    maxTimerRef.current = setTimeout(() => finalize(true), MAX_RECORD_MS);
  }

  const bars = [12, 22, 34, 18, 30, 14, 26, 20, 32, 16];

  return (
    <div className="flex w-full flex-col items-center gap-2 sm:w-40">
      <button
        type="button"
        onClick={() => (activeRef.current ? finalize(true) : start())}
        disabled={disabled}
        aria-label={listening ? "Akhiri perekaman dan pindahkan teks ke kolom" : "Mulai perekaman suara"}
        className={`relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition disabled:opacity-40 ${
          listening ? "mic-live bg-[#B23A32]" : "bg-[#7A1C1C] hover:bg-[#8f2323]"
        }`}
      >
        {listening ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />
          </svg>
        )}
        {listening && <span className="absolute inset-0 animate-ping rounded-full border-2 border-[#D4A017]" />}
      </button>

      <div className="flex h-6 items-end gap-[3px]" aria-hidden>
        {bars.map((h, i) => (
          <span
            key={i}
            className={`w-[3px] rounded-full transition-all ${listening ? "bg-[#D4A017]" : "bg-[#d8cbbd]"}`}
            style={{ height: listening ? `${Math.max(5, (h * (1 + Math.sin(i * 1.7) * 0.35)) / 1.8)}px` : "4px" }}
          />
        ))}
      </div>

      <p
        aria-live="polite"
        className={`text-center text-xs leading-snug ${warning ? "font-semibold text-[#B88412]" : "text-[#8a7a6d]"}`}
      >
        {!supported
          ? "Mikrofon/STT tidak tersedia — pakai kolom teks"
          : warning || status}
      </p>

      {preview && (
        <div aria-live="polite" className="w-full rounded-lg border border-[#e6d9c8] bg-white px-3 py-2">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#B88412]">
            Transkrip langsung
          </p>
          <p className="text-[12px] font-semibold leading-relaxed text-[#5f5148]">“{preview}”</p>
        </div>
      )}

      <p className="text-center text-[10px] leading-snug text-[#9a8b7c]">
        STT model Indonesia — logat Minang bisa disunting di kolom teks.
      </p>
    </div>
  );
}
