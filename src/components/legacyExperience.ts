import { KATO_NAN_AMPEK, PETATAH_PETITIH, normalizeKatoName } from "@/data/knowledge";
import { MINANG_DIALECT_REVIEW } from "@/data/dialects";
import { SCENARIOS, type Scenario } from "@/data/scenarios";
import type { Evaluation } from "@/app/api/evaluate/route";

type Kosa = { kata: string; arti: string; catatan: string };
type TanyoResult = {
  target_kato: string;
  alasan_kato: string;
  opsi_kalimat: { tipe: string; teks_minang: string; arti_indonesia: string }[];
  kosakata_kunci: Kosa[];
  petatah_petitih: { teks: string; makna: string };
  do_dont?: { lakukan: string[]; hindari: string[] };
  rujukan?: string[];
  sumber?: string;
};
type BedahResult = {
  ungkapan_asli: string;
  arti_harfiah: string;
  makna_tersirat: string;
  nuansa: string;
  saran_respons: string;
  rujukan_kurasi?: string;
  status_kurasi?: string;
  penjelasan_makna?: string;
  sumber?: string;
  rujukan?: string[];
  makna_kiasan?: string[];
  nuansa_positif?: string;
  nuansa_perlu_diperhatikan?: string;
  contoh_penggunaan?: string[];
  konteks_pengguna?: string;
};
type SavedItem = { id: string; teks: string; arti: string; kato: string; jenis: string };
type SpeechResult = { results: ArrayLike<{ 0: { transcript: string } }> };
type Recognition = {
  lang: string;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechResult) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const SAKU_KEY = "katokito_saku_v1";
const KATO_ORDER = ["Kato Mandaki", "Kato Mandata", "Kato Manurun", "Kato Malereang"];
const KATO_RULES = [...KATO_NAN_AMPEK].sort(
  (a, b) => KATO_ORDER.indexOf(a.name) - KATO_ORDER.indexOf(b.name)
);
const KATO_NAMES = KATO_RULES.map((item) => item.name);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char] || char);
}

function renderRujukan(items: string[]): string {
  return items.map((item) => {
    const separator = item.lastIndexOf(" | https://");
    if (separator > 0) {
      const title = item.slice(0, separator);
      const url = item.slice(separator + 3);
      return `<li>${escapeHtml(title)} · <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Buka sumber</a></li>`;
    }
    if (/^https:\/\//i.test(item)) {
      return `<li><a href="${escapeHtml(item)}" target="_blank" rel="noopener noreferrer">Buka sumber rujukan</a></li>`;
    }
    return `<li>${escapeHtml(item)}</li>`;
  }).join("");
}

function renderProvenance(source?: string): string {
  const value = source || "Asal jawaban belum dicatat";
  const normalized = value.toLocaleLowerCase("id");
  const label = /fallback lokal|kuota gemini|kunci gemini|ai tidak tersedia|pencarian ai tidak tersedia/.test(normalized)
    ? "Fallback lokal"
    : /\bai\b/.test(normalized)
      ? "AI"
      : /kurasi|aturan lokal|pemeriksaan tutur/.test(normalized)
        ? "Kurasi / aturan lokal"
        : "Asal jawaban belum pasti";
  const inventoryLinks = MINANG_DIALECT_REVIEW.inventories.map((item) =>
    `<li><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.label)}</a></li>`
  ).join("");
  return `<section class="app-note provenance"><b>Asal jawaban: ${escapeHtml(label)}</b><p>${escapeHtml(value)}</p><p><b>Ragam:</b> ${escapeHtml(MINANG_DIALECT_REVIEW.status)}. ${escapeHtml(MINANG_DIALECT_REVIEW.note)}</p><details><summary>Rujukan ragam bahasa</summary><ul>${inventoryLinks}</ul></details></section>`;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function required<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Missing KatoKito element: ${selector}`);
  return element;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const raw = await response.text();
    let data: unknown = null;
    if (raw) {
      try {
        data = JSON.parse(raw);
      } catch {
        if (!response.ok) {
          throw new Error(`Server mengembalikan respons non-JSON (${response.status}). Coba muat ulang halaman lalu ulangi.`);
        }
        throw new Error("Respons server bukan JSON yang valid.");
      }
    }
    if (!response.ok) {
      const message = isRecord(data) && typeof data.error === "string"
        ? data.error
        : `Permintaan gagal (${response.status}).`;
      throw new Error(message);
    }
    if (data === null) {
      throw new Error("Server mengembalikan respons kosong.");
    }
    return data as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Proses terlalu lama. Silakan coba lagi.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

type ProcessMode = "tanyo" | "latihan" | "bedah";
type ProcessStepInfo = { title: string; detail: string; labels: string[]; notes: string[] };
const PROCESS_STEPS: Record<ProcessMode, ProcessStepInfo> = {
  tanyo: {
    title: "Meracik kalimat sopan",
    detail: "Menyiapkan dua pilihan tutur yang sesuai momen.",
    labels: ["Membaca situasi & lawan bicara", "Menyiapkan rujukan tutur", "AI meracik dua pilihan kalimat", "Guardrail & validasi akhir"],
    notes: [
      "Mengenali posisi lawan bicara, nuansa momen, dan target Kato Nan Ampek.",
      "Mengambil kosakata adat, rujukan logat daerah, dan etika tutur yang relevan.",
      "Menyusun dua variasi kalimat Minang beserta arti dan catatan penggunaannya.",
      "Memeriksa kesesuaian petatah dengan kurasi lokal agar tidak ada klaim palsu."
    ]
  },
  latihan: {
    title: "Menilai tutur kamu",
    detail: "Menimbang etika, diksi, dan koreksi kata demi kata.",
    labels: ["Membaca kalimat & skenario", "Menyiapkan rujukan penilaian", "AI menilai etika & diksi", "Guardrail & kunci hasil"],
    notes: [
      "Memetakan skenario latihan, target Kato, dan kalimat jawabanmu.",
      "Menyiapkan rubrik Raso jo Pareso serta daftar kata kasar atau kurang pas.",
      "Menilai ketepatan posisi tutur, kehalusan diksi, dan rekomendasi perbaikan.",
      "Memvalidasi skor, petatah rujukan, dan balasan karakter lawan bicara."
    ]
  },
  bedah: {
    title: "Membedah makna pituah",
    detail: "Mengurai kiasan dan menjaga makna tetap pada kurasi.",
    labels: ["Membaca ungkapan adat", "Mencocokkan kurasi petatah", "AI mengurai makna", "Guardrail & respons sopan"],
    notes: [
      "Menormalisasi teks ungkapan atau pesan pituah yang kamu kirimkan.",
      "Mencocokkan ungkapan dengan arsip petatah-petitih terkurasi KatoKito.",
      "Mengurai arti harfiah, makna tersirat, nuansa, dan contoh respons sopan.",
      "Mengunci hasil agar tetap setia pada rujukan adat tanpa mengarang makna."
    ]
  }
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withGloss(text: string, glossaries: Kosa[]): string {
  const matches = glossaries
    .filter((item) => item.kata.trim())
    .sort((a, b) => b.kata.length - a.kata.length);
  if (!matches.length) return escapeHtml(text);
  const expression = new RegExp(matches.map((item) => escapeRegExp(item.kata)).join("|"), "gi");
  let output = "";
  let cursor = 0;
  for (const match of text.matchAll(expression)) {
    const value = match[0];
    const index = match.index ?? 0;
    const entry = matches.find((item) => item.kata.toLowerCase() === value.toLowerCase());
    if (!entry) continue;
    output += escapeHtml(text.slice(cursor, index));
    output += `<button type="button" class="gloss" data-gloss-kata="${escapeHtml(entry.kata)}" data-gloss-arti="${escapeHtml(entry.arti)}" data-gloss-catatan="${escapeHtml(entry.catatan || "")}" title="${escapeHtml(`${entry.arti}${entry.catatan ? ` — ${entry.catatan}` : ""}`)}">${escapeHtml(value)}</button>`;
    cursor = index + value.length;
  }
  return output + escapeHtml(text.slice(cursor));
}

export function attachLegacyExperience(root: HTMLElement): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  const select = <T extends Element>(selector: string) => required<T>(root, selector);
  const optional = <T extends Element>(selector: string) => root.querySelector<T>(selector);
  optional<HTMLFormElement>("#fm")?.remove();
  optional<HTMLDialogElement>("#dlg")?.remove();
  const roleplayLead = optional<HTMLElement>("#pane-latihan .lead");
  if (roleplayLead) roleplayLead.textContent = "Pilih lawan bicara dan skenario, lalu balas lewat teks atau suara. Karakter merespons sebagai lawan bicara; koreksi dan alasan penilaian muncul di setiap giliran.";
  const appMeta = optional<HTMLElement>("#app .app-meta");
  if (appMeta && !optional("#privacyNote")) {
    appMeta.insertAdjacentHTML("afterend", `<p class="app-note privacy-note" id="privacyNote">Jangan masukkan nama lengkap atau rahasia pribadi. Teks yang diproses Gemini dikirim ke layanan Gemini; audio pelafalan dijalankan oleh suara yang tersedia di perangkat. Saku Adat tetap tersimpan di browser ini.</p>`);
  }
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  let speechTimer: ReturnType<typeof setTimeout> | undefined;
  let frame = 0;
  let activeScenario: Scenario | null = null;
  let selectedTrainingKato: Scenario["targetKato"] | null = null;
  let turns = 0;
  let saved: SavedItem[] = [];
  let processOverlay: HTMLElement | null = null;
  let processTickTimer: ReturnType<typeof setInterval> | undefined;
  let processKeyHandler: ((event: KeyboardEvent) => void) | undefined;
  let processDismissed = false;
  let processState: { mode: ProcessMode; active: number; done: boolean; started: number; inspected: number | null } | null = null;
  let resultPage: HTMLElement | null = null;
  let resultOrigins: { element: HTMLElement; parent: Node; nextSibling: Node | null }[] = [];
  const appSection = optional<HTMLElement>("#app");
  const heroSection = optional<HTMLElement>("#top");
  if (appSection && heroSection) heroSection.after(appSection);

  const syncProcessView = (elapsedMs?: number) => {
    if (!processOverlay || !processState) return;
    const { mode, active, done, started, inspected } = processState;
    const process = PROCESS_STEPS[mode];
    const current = Math.min(active, process.labels.length - 1);
    const shown = inspected !== null && !done ? Math.min(inspected, process.labels.length - 1) : current;
    const elapsedSec = ((elapsedMs ?? (Date.now() - started)) / 1000).toFixed(1);

    // Smoothly creep progress while waiting on the AI step (active === 2)
    let pct = done ? 100 : Math.min(94, Math.round(((active + 0.45) / process.labels.length) * 100));
    if (!done && active === 2) {
      const waitSec = Math.max(0, (Date.now() - started - 600) / 1000);
      pct = Math.min(84, Math.round(61 + waitSec * 6));
    }

    const card = processOverlay.querySelector<HTMLElement>(".kk-process-card");
    const icon = processOverlay.querySelector<HTMLElement>(".kk-process-icon");
    const eyebrow = processOverlay.querySelector<HTMLElement>(".kk-process-eyebrow");
    const count = processOverlay.querySelector<HTMLElement>(".kk-process-count");
    const bar = processOverlay.querySelector<HTMLElement>(".kk-process-progress > span");
    const currentBox = processOverlay.querySelector<HTMLElement>(".kk-process-current");
    const currentTitle = processOverlay.querySelector<HTMLElement>(".kk-process-current > b");
    const currentDesc = processOverlay.querySelector<HTMLElement>(".kk-process-current > p");
    const footStatus = processOverlay.querySelector<HTMLElement>(".kk-process-status");
    const hideBtn = processOverlay.querySelector<HTMLButtonElement>(".kk-process-hide");

    card?.classList.toggle("is-done", done);
    if (icon) {
      icon.classList.toggle("is-done", done);
      icon.innerHTML = done
        ? `<span class="kk-process-check" aria-hidden="true">✓</span>`
        : `<span class="kk-process-spinner" aria-hidden="true"></span>`;
    }
    if (eyebrow) eyebrow.textContent = done ? "Proses selesai" : "Dapur AI sedang bekerja";
    if (count) count.textContent = done ? `${elapsedSec}s · Selesai` : `${active + 1}/${process.labels.length} · ${elapsedSec}s`;
    if (bar) bar.style.width = `${pct}%`;

    currentBox?.classList.toggle("is-done", done);
    if (currentTitle) {
      currentTitle.textContent = done
        ? "Hasil siap ditampilkan"
        : inspected !== null
          ? `Tahap ${shown + 1}: ${process.labels[shown]}`
          : process.labels[current];
    }
    if (currentDesc) {
      currentDesc.textContent = done
        ? "KatoKito menyajikan hasil setelah semua tahap selesai."
        : process.notes[shown] || "Mamak sedang mengerjakan tahap ini...";
    }
    if (footStatus) {
      footStatus.textContent = done
        ? "Tahap selesai"
        : inspected !== null
          ? "Mode pratinjau tahap (klik lagi untuk ikuti aktif)"
          : "Klik tahap untuk lihat detail";
    }
    if (hideBtn) hideBtn.hidden = done;

    const items = processOverlay.querySelectorAll<HTMLLIElement>(".kk-process-list li");
    items.forEach((li, index) => {
      const complete = done || index < active;
      const running = !done && index === active;
      const isInspected = !done && inspected === index;
      li.classList.toggle("is-done", complete);
      li.classList.toggle("is-running", running);
      li.classList.toggle("is-inspected", isInspected);
      const badge = li.querySelector<HTMLElement>("i");
      const tag = li.querySelector<HTMLElement>("small");
      if (badge) badge.textContent = complete ? "✓" : String(index + 1);
      if (tag) {
        tag.textContent = running ? "berjalan" : complete ? "selesai" : "menunggu";
        tag.hidden = !running && !complete && !isInspected;
      }
    });
  };

  const renderProcess = (mode: ProcessMode, active: number, done = false, elapsed?: number) => {
    if (processDismissed) return;
    const process = PROCESS_STEPS[mode];
    const fresh = !processOverlay;
    if (!processOverlay) {
      processOverlay = document.createElement("div");
      processOverlay.className = "kk-process-backdrop";
      processOverlay.setAttribute("role", "dialog");
      processOverlay.setAttribute("aria-modal", "true");
      processOverlay.setAttribute("aria-labelledby", "kk-process-title");
      processOverlay.innerHTML = `<section class="kk-process-card">
        <header class="kk-process-head">
          <span class="kk-process-icon"><span class="kk-process-spinner" aria-hidden="true"></span></span>
          <div class="kk-process-intro">
            <span class="kk-process-eyebrow">Dapur AI sedang bekerja</span>
            <h2 id="kk-process-title">${process.title}</h2>
            <p>${process.detail}</p>
            <small>Mamak Digital · ${mode === "tanyo" ? "Generator" : mode === "latihan" ? "Evaluator" : "Penerjemah Adat"}</small>
          </div>
          <span class="kk-process-count">1/${process.labels.length} · 0.0s</span>
        </header>
        <div class="kk-process-progress"><span></span></div>
        <div class="kk-process-current" aria-live="polite">
          <b>${process.labels[0]}</b>
          <p>${process.notes[0]}</p>
        </div>
        <ol class="kk-process-list">${process.labels.map((label, index) => `
          <li>
            <button type="button" class="kk-process-step" data-step-index="${index}">
              <i>${index + 1}</i>
              <span>${label}</span>
              <small hidden></small>
            </button>
          </li>`).join("")}
        </ol>
        <footer class="kk-process-foot">
          <span class="kk-process-status">Klik tahap untuk lihat detail</span>
          <button type="button" class="kk-process-hide">Lanjutkan di latar</button>
        </footer>
      </section>`;
      document.body.append(processOverlay);

      processOverlay.querySelectorAll<HTMLButtonElement>(".kk-process-step").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!processState || processState.done) return;
          const idx = Number(btn.dataset.stepIndex ?? 0);
          processState.inspected = processState.inspected === idx || idx === processState.active ? null : idx;
          syncProcessView();
        });
      });

      processOverlay.querySelector<HTMLButtonElement>(".kk-process-hide")?.addEventListener("click", () => {
        processDismissed = true;
        closeProcess();
      });

      processKeyHandler = (event: KeyboardEvent) => {
        if (event.key === "Escape" && processOverlay) {
          processDismissed = true;
          closeProcess();
        }
      };
      window.addEventListener("keydown", processKeyHandler);

      if (processTickTimer) clearInterval(processTickTimer);
      processTickTimer = setInterval(() => {
        if (processState && !processState.done) syncProcessView();
      }, 120);
    }

    processState = {
      mode,
      active,
      done,
      started: processState?.started ?? Date.now(),
      inspected: done ? null : processState?.inspected ?? null
    };
    syncProcessView(elapsed);

    if (fresh) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => processOverlay?.classList.add("is-show"));
      });
    } else {
      processOverlay.classList.add("is-show");
    }
  };

  const closeProcess = () => {
    if (processTickTimer) {
      clearInterval(processTickTimer);
      processTickTimer = undefined;
    }
    if (processKeyHandler) {
      window.removeEventListener("keydown", processKeyHandler);
      processKeyHandler = undefined;
    }
    processState = null;
    const el = processOverlay;
    if (!el) return;
    processOverlay = null;
    el.classList.remove("is-show");
    el.classList.add("is-hide");
    let removed = false;
    const done = () => {
      if (removed) return;
      removed = true;
      el.remove();
    };
    el.addEventListener("transitionend", done, { once: true });
    window.setTimeout(done, 340);
  };

  const withProcess = async <T,>(mode: ProcessMode, task: () => Promise<T>): Promise<T> => {
    const started = Date.now();
    processDismissed = false;
    processState = { mode, active: 0, done: false, started, inspected: null };
    renderProcess(mode, 0);
    await delay(280);
    if (!processDismissed) renderProcess(mode, 1);
    await delay(260);
    if (!processDismissed) renderProcess(mode, 2);
    try {
      const result = await task();
      if (!processDismissed) {
        renderProcess(mode, 3);
        await delay(220);
      }
      if (!processDismissed) {
        renderProcess(mode, 4, true, Date.now() - started);
        await delay(460);
        closeProcess();
      }
      return result;
    } catch (error) {
      closeProcess();
      throw error;
    }
  };

  const toast = (message: string) => {
    const element = optional<HTMLElement>("#tz");
    if (!element) return;
    element.textContent = message;
    element.classList.add("on");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove("on"), 2200);
  };

  const setStatus = (id: string, message: string) => {
    const el = optional<HTMLElement>(`#${id}`);
    if (el) el.innerHTML = message;
  };
  const setLoading = (btn: HTMLButtonElement | null, loading: boolean, idle: string, busy: string) => {
    if (!btn) return;
    btn.disabled = loading;
    btn.classList.toggle("is-loading", loading);
    btn.textContent = loading ? busy : idle;
    btn.setAttribute("aria-busy", String(loading));
  };
  const skeleton = (n = 2) => `<div class="skeleton-stack" aria-hidden="true">${Array.from({ length: n }).map(() => '<div class="skeleton"></div>').join("")}</div>`;
  const inlineError = (message: string, retry: string) => `<div class="inline-error"><b>Gagal memuat</b><p>${escapeHtml(message)}</p><div class="act-row"><button type="button" class="btn ghost" data-retry="${retry}">Coba lagi</button></div></div>`;
  const isSaved = (teks: string) => saved.some((item) => item.teks === teks);
  let lastLatihInput = "";
  const refreshRoleplayProgress = () => {
    const label = optional<HTMLElement>("#roleplayProgressLabel");
    const turn = optional<HTMLElement>("#roleplayTurn");
    const bar = optional<HTMLElement>("#roleplayProgressBar");
    const max = activeScenario?.maxTurns ?? 0;
    if (label) label.textContent = activeScenario ? `${activeScenario.title} · ${activeScenario.targetKato}` : "Belum mulai";
    if (turn) turn.textContent = `${turns}/${max}`;
    if (bar) bar.style.width = max ? `${Math.min(100, Math.round((turns / max) * 100))}%` : "0%";
  };
  const setQuickReplies = (items: string[]) => {
    const box = optional<HTMLElement>("#quickReplies");
    if (!box) return;
    const uniq = Array.from(new Set(items.map((i) => i.trim()).filter(Boolean))).slice(0, 3);
    box.innerHTML = uniq.length
      ? `<span class="helper-text" style="width:100%">Saran jawaban cepat:</span>` + uniq.map((text) => `<button type="button" data-quick-reply="${escapeHtml(text)}">${escapeHtml(text.length > 58 ? text.slice(0, 57) + "…" : text)}</button>`).join("")
      : "";
  };
  const getSpeechConstructor = () => {
    const speechWindow = window as SpeechWindow;
    return speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
  };
  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      toast("Audio belum didukung browser ini.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    utterance.rate = 0.88;
    utterance.pitch = 0.96;
    const voices = window.speechSynthesis.getVoices();
    utterance.voice = voices.find((voice) => voice.lang.toLowerCase() === "id-id")
      || voices.find((voice) => voice.lang.toLowerCase().startsWith("id-"))
      || null;
    window.speechSynthesis.speak(utterance);
  };
  const copy = async (text: string, btn?: HTMLButtonElement | null) => {
    try {
      await navigator.clipboard.writeText(text);
      if (btn) {
        const old = btn.textContent;
        btn.textContent = "Tersalin ✓";
        btn.classList.add("is-done");
        setTimeout(() => { if (btn.isConnected) { btn.textContent = old || "Salin"; btn.classList.remove("is-done"); } }, 1400);
      } else {
        toast("Tersalin.");
      }
    } catch {
      toast("Blok teksnya lalu salin manual.");
    }
  };
  const restoreResultPage = () => {
    if (!resultPage || resultPage.hidden) return;
    [...resultOrigins].reverse().forEach(({ element, parent, nextSibling }) => {
      const insertionPoint = nextSibling?.parentNode === parent ? nextSibling : null;
      parent.insertBefore(element, insertionPoint);
    });
    resultOrigins = [];
    resultPage.hidden = true;
    const panes = optional<HTMLElement>(".panes");
    if (panes) panes.hidden = false;
  };
  const openResultPage = (element: HTMLElement, mode: ProcessMode, companion?: HTMLElement) => {
    const panes = select<HTMLElement>(".panes");
    if (!resultPage) {
      resultPage = document.createElement("section");
      resultPage.className = "feature-result-page";
      resultPage.hidden = true;
      resultPage.tabIndex = -1;
      resultPage.setAttribute("role", "region");
      document.body.append(resultPage);
    }
    if (resultPage.contains(element)) return;
    const movingElements = [companion, element].filter((item): item is HTMLElement => Boolean(item));
    resultOrigins = movingElements.map((item) => ({ element: item, parent: item.parentNode || panes, nextSibling: item.nextSibling }));
    const title = mode === "tanyo" ? "Hasil Tanyo Momen" : mode === "latihan" ? "Hasil Latihan" : "Hasil Bedah Pituah";
    resultPage.dataset.mode = mode;
    resultPage.innerHTML = `<div class="feature-result-inner"><button type="button" class="result-back" data-result-back>← Kembali ke input</button><p class="mk"><span>${escapeHtml(title)}</span></p><div class="feature-result-content" id="feature-result-content" aria-live="polite"></div></div>`;
    resultPage.querySelector<HTMLButtonElement>("[data-result-back]")?.addEventListener("click", (event) => {
      event.stopPropagation();
      restoreResultPage();
    });
    resultPage.querySelector<HTMLElement>("#feature-result-content")?.append(...movingElements);
    resultPage.hidden = false;
    panes.hidden = true;
    resultPage.focus({ preventScroll: true });
  };
  const focusFeatureInput = (name: string) => {
    const target = name === "latihan"
      ? (optional<HTMLElement>("#latihInput") || optional<HTMLElement>("#roleplayChoices button"))
      : name === "bedah"
        ? optional<HTMLElement>("#bedahInput")
        : optional<HTMLElement>("#tanyoSituasi");
    target?.focus({ preventScroll: true });
  };
  const FEATURE_LABELS: Record<string, { title: string; subtitle: string }> = {
    tanyo: { title: "Tanyo Momen", subtitle: "Susun kalimat sopan sesuai Kato Nan Ampek" },
    latihan: { title: "Latihan / Roleplay", subtitle: "Uji tutur & evaluasi Raso jo Pareso" },
    bedah: { title: "Bedah Pituah", subtitle: "Urai makna kiasan dari kurasi adat" }
  };
  let featureBar = optional<HTMLElement>("#kkFeatureBar");
  if (!featureBar && appSection) {
    const appShell = appSection.querySelector<HTMLElement>(".wrap") || appSection;
    featureBar = document.createElement("div");
    featureBar.id = "kkFeatureBar";
    featureBar.className = "kk-feature-bar";
    featureBar.hidden = true;
    featureBar.innerHTML = `<button type="button" class="kk-feature-back" id="kkFeatureBack">← Kembali ke Beranda</button>
      <div class="kk-feature-meta"><b id="kkFeatureTitle">Tanyo Momen</b><span id="kkFeatureSub"></span></div>`;
    appShell.prepend(featureBar);
  }
  featureBar?.querySelector<HTMLButtonElement>("#kkFeatureBack")?.addEventListener("click", (event) => {
    event.preventDefault();
    exitFeaturePage();
  }, { signal });
  const THEME_KEY = "katokito_theme_v1";
  const headerEl = optional<HTMLElement>("#hd");
  const navEl = optional<HTMLElement>("#hd nav");
  let navPill = navEl?.querySelector<HTMLElement>(".kk-nav-pill") || null;
  if (navEl && !navPill) {
    navPill = document.createElement("span");
    navPill.className = "kk-nav-pill";
    navPill.setAttribute("aria-hidden", "true");
    navEl.prepend(navPill);
  }
  const positionNavPill = () => {
    if (!navEl || !navPill) return;
    const activeLink = navEl.querySelector<HTMLElement>("a[data-mode].on");
    if (!activeLink || activeLink.offsetWidth === 0) {
      navPill.style.opacity = "0";
      return;
    }
    navPill.style.opacity = "1";
    navPill.style.width = `${activeLink.offsetWidth}px`;
    navPill.style.transform = `translateX(${activeLink.offsetLeft}px)`;
  };
  window.addEventListener("resize", positionNavPill, { passive: true, signal });

  let themeBtn = optional<HTMLButtonElement>("#kkThemeToggle");
  const applyTheme = (senja: boolean) => {
    document.body.classList.toggle("kk-theme-senja", senja);
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(senja));
      themeBtn.innerHTML = senja
        ? `<span aria-hidden="true">☀</span><span>Lontar</span>`
        : `<span aria-hidden="true">☾</span><span>Senja</span>`;
      themeBtn.title = senja ? "Beralih ke tema siang (Kertas Lontar)" : "Beralih ke mode malam (Surau Senja)";
    }
  };
  if (headerEl && !themeBtn) {
    themeBtn = document.createElement("button");
    themeBtn.id = "kkThemeToggle";
    themeBtn.type = "button";
    themeBtn.className = "kk-theme-toggle";
    headerEl.append(themeBtn);
  }
  themeBtn?.addEventListener("click", () => {
    const next = !document.body.classList.contains("kk-theme-senja");
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next ? "senja" : "lontar");
    } catch {
      // ignore storage errors
    }
  }, { signal });
  try {
    applyTheme(localStorage.getItem(THEME_KEY) === "senja");
  } catch {
    applyTheme(false);
  }

  const exitFeaturePage = () => {
    restoreResultPage();
    document.body.classList.remove("kk-feature-mode");
    if (featureBar) featureBar.hidden = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const setTab = (name: string) => {
    restoreResultPage();
    document.body.dataset.feature = name;
    root.querySelectorAll<HTMLButtonElement>(".app-tabs button").forEach((button) => {
      const active = button.dataset.pane === name;
      button.classList.toggle("on", active);
      button.setAttribute("aria-selected", String(active));
    });
    root.querySelectorAll<HTMLAnchorElement>(".hd nav a[data-mode]").forEach((link) => {
      const active = link.dataset.mode === name;
      link.classList.toggle("on", active);
      link.setAttribute("aria-selected", String(active));
    });
    root.querySelectorAll<HTMLElement>(".pane").forEach((pane) => {
      pane.classList.toggle("on", pane.id === `pane-${name}`);
    });
    const info = FEATURE_LABELS[name] || FEATURE_LABELS.tanyo;
    const titleEl = optional<HTMLElement>("#kkFeatureTitle");
    const subEl = optional<HTMLElement>("#kkFeatureSub");
    if (titleEl) titleEl.textContent = info.title;
    if (subEl) subEl.textContent = info.subtitle;
    requestAnimationFrame(positionNavPill);
  };
  const openAppTab = (name: string) => {
    setTab(name);
    document.body.classList.add("kk-feature-mode");
    if (featureBar) featureBar.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => focusFeatureInput(name), 260);
  };
  optional<HTMLAnchorElement>(".hd .lg")?.addEventListener("click", (event) => {
    if (!document.body.classList.contains("kk-feature-mode")) return;
    event.preventDefault();
    exitFeaturePage();
  }, { signal });
  const revealResult = (element: HTMLElement, mode: ProcessMode, companion?: HTMLElement) => {
    element.setAttribute("aria-live", "polite");
    element.setAttribute("aria-atomic", "true");
    openResultPage(element, mode, companion);
  };
  root.querySelectorAll<HTMLAnchorElement>(".hd nav a").forEach((link) => {
    const label = link.textContent?.trim().toLowerCase();
    const mode = label?.includes("latihan") ? "latihan" : label?.includes("bedah") ? "bedah" : label?.includes("tanyo") ? "tanyo" : null;
    if (!mode) return;
    link.dataset.mode = mode;
    link.href = "#app";
    link.setAttribute("role", "tab");
    link.setAttribute("aria-selected", String(mode === "tanyo"));
    link.classList.toggle("on", mode === "tanyo");
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openAppTab(mode);
    }, { signal });
  });
  document.body.dataset.feature = "tanyo";
  requestAnimationFrame(positionNavPill);
  optional<HTMLAnchorElement>("#go")?.addEventListener("click", (event) => {
    event.preventDefault();
    openAppTab("tanyo");
  }, { signal });
  let sakuFilter = "all";
  let sakuQuery = "";
  const updateSaku = () => {
    select<HTMLElement>("#sakuCount").textContent = String(saved.length);
    const q = sakuQuery.trim().toLowerCase();
    const filtered = saved.map((item, index) => ({ item, index })).filter(({ item }) => {
      const byFilter = sakuFilter === "all" ? true
        : sakuFilter === "kalimat" || sakuFilter === "kosakata" ? item.jenis === sakuFilter
        : normalizeKatoName(item.kato) === sakuFilter;
      const hay = `${item.teks} ${item.arti} ${item.kato}`.toLowerCase();
      return byFilter && (!q || hay.includes(q));
    });
    select<HTMLElement>("#sakuList").innerHTML = filtered.length
      ? filtered.map(({ item, index }) => `<div class="saku-item">
          <div class="saku-item-head"><span class="badge">${escapeHtml(item.kato)}</span><small class="saku-kind">${escapeHtml(item.jenis || "kalimat")}</small></div>
          <b>${escapeHtml(item.teks)}</b>
          <small>${escapeHtml(item.arti || "")}</small>
          <div class="saku-item-actions">
            <button type="button" class="ghost" data-copy="${escapeHtml(item.teks)}">Salin</button>
            <button type="button" class="ghost" data-say="${escapeHtml(item.teks)}">Dengarkan</button>
            <button type="button" data-del="${index}">Hapus</button>
          </div>
        </div>`).join("")
      : (saved.length
        ? '<p class="app-note">Tidak ada simpanan yang cocok dengan filter ini.</p>'
        : '<div class="empty-state" id="sakuEmptyAction"><b>Saku Adat masih kosong</b>Simpan kalimat, kosakata, atau saran dari hasil Tanyo/Latihan/Bedah.</div><button type="button" class="btn" id="sakuGoTanyo">Mulai dari Tanyo Momen</button>');

    const counts = Object.fromEntries(KATO_NAMES.map((name) => [name, 0])) as Record<string, number>;
    saved.forEach((item) => {
      const name = KATO_NAMES.find((kato) => normalizeKatoName(item.kato) === kato || item.kato.includes(kato.replace("Kato ", "")));
      if (name) counts[name] += 1;
    });
    const max = Math.max(5, ...Object.values(counts));
    select<HTMLElement>("#mastery").innerHTML = KATO_RULES.map((kato) => {
      const count = counts[kato.name];
      return `<div class="barline"><span>${escapeHtml(kato.name.replace("Kato ", ""))}</span>
        <span class="track"><span class="fill" style="width:${Math.round(count / max * 100)}%"></span></span>
        <span>${count}</span></div>`;
    }).join("");
  };
  const save = (teks: string, arti: string, kato: string, jenis = "kalimat") => {
    if (saved.some((item) => item.teks === teks && item.jenis === jenis)) {
      toast("Sudah ada di Saku Adat.");
      return;
    }
    const next = [{ id: `${Date.now()}-${Math.random()}`, teks, arti, kato: normalizeKatoName(kato), jenis }, ...saved].slice(0, 60);
    try {
      localStorage.setItem(SAKU_KEY, JSON.stringify(next));
      saved = next;
      updateSaku();
      toast("Disimpan ke Saku Adat.");
    } catch {
      toast("Saku Adat tidak bisa disimpan di browser ini.");
    }
  };
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.closest("[data-result-back]")) {
      restoreResultPage();
      return;
    }
    const button = target.closest<HTMLButtonElement>("[data-copy], [data-say], [data-save]");
    if (!button) return;
    if (button.dataset.copy) void copy(button.dataset.copy, button);
    if (button.dataset.say) {
      speak(button.dataset.say);
      const old = button.textContent;
      button.textContent = "Diputar…";
      button.classList.add("is-done");
      setTimeout(() => { if (button.isConnected) { button.textContent = old || "Dengarkan"; button.classList.remove("is-done"); } }, 900);
    }
    if (button.dataset.save) {
      const wasSaved = isSaved(button.dataset.save);
      save(button.dataset.save, button.dataset.arti || "", button.dataset.kato || "Kato Mandaki", button.dataset.jenis || "kalimat");
      if (!wasSaved || isSaved(button.dataset.save)) {
        button.textContent = "Tersimpan ✓";
        button.classList.add("is-done");
        button.setAttribute("disabled", "true");
      }
    }
  }, { signal });

  const renderTanyo = (result: TanyoResult) => {
    const output = select<HTMLElement>("#tanyoResult");
    const vocabulary = result.kosakata_kunci || [];
    const options = result.opsi_kalimat || [];
    const katoNormalized = normalizeKatoName(result.target_kato);
    const katoRule = KATO_NAN_AMPEK.find((k) => normalizeKatoName(k.name) === katoNormalized);
    const katoMeta: Record<string, { icon: string; tone: string }> = {
      "Kato Mandaki": { icon: "↗", tone: "Hormat ke yang lebih tua / dituakan" },
      "Kato Mandata": { icon: "↔", tone: "Setara & menjaga tenggang rasa" },
      "Kato Manurun": { icon: "↘", tone: "Lembut mengayomi ke yang lebih muda" },
      "Kato Malereng": { icon: "〰", tone: "Kiasan halus & musyawarah" }
    };
    const meta = katoMeta[katoNormalized] || { icon: "◈", tone: katoRule?.kepada || "Etika tutur Minangkabau" };
    const saveLabel = (text: string) => isSaved(text) ? "Tersimpan ✓" : "Simpan ke Saku Adat";
    const saveAttrs = (text: string) => isSaved(text) ? ' class="is-done" disabled' : "";
    const primaryOption = options[0];

    output.innerHTML = `<div class="kk-tanyo-wrap">
      <section class="res-card kk-tanyo-hero" style="--stagger:0">
        <div class="kk-tanyo-hero-top">
          <div class="kk-tanyo-kato-pill">
            <span class="kk-tanyo-kato-icon" aria-hidden="true">${meta.icon}</span>
            <div>
              <span class="kk-tanyo-eyebrow">Arah Tutur · Kato Nan Ampek</span>
              <h3>${escapeHtml(result.target_kato)}</h3>
            </div>
          </div>
          <div class="kk-tanyo-hero-tags">
            <span class="kk-tanyo-tag">${escapeHtml(meta.tone)}</span>
            ${result.sumber ? `<span class="kk-tanyo-tag is-source">${escapeHtml(result.sumber.includes("gemini") ? "Gemini + Kurasi" : "Kurasi Lokal")}</span>` : ""}
          </div>
        </div>
        <p class="kk-tanyo-reason">${escapeHtml(result.alasan_kato)}</p>
        <div class="kk-tanyo-hero-bar">
          <div class="kk-tanyo-stats">
            <span><b>${options.length}</b> Pilihan kalimat</span>
            <span><b>${vocabulary.length}</b> Kosakata kunci</span>
          </div>
          ${primaryOption ? `<div class="kk-tanyo-quick">
            <button type="button" class="kk-tanyo-quick-btn" data-copy="${escapeHtml(primaryOption.teks_minang)}">Salin opsi utama</button>
            <button type="button" class="kk-tanyo-quick-btn is-audio" data-say="${escapeHtml(primaryOption.teks_minang)}">Dengarkan</button>
          </div>` : ""}
        </div>
      </section>

      <section class="kk-tanyo-section" style="--stagger:1">
        <div class="kk-tanyo-toolbar">
          <div class="kk-tanyo-tabs" role="tablist" aria-label="Filter pilihan kalimat">
            <button type="button" class="is-active" data-tanyo-filter="all" role="tab" aria-selected="true">Semua (${options.length})</button>
            ${options.map((opt, idx) => `<button type="button" data-tanyo-filter="${idx}" role="tab" aria-selected="false">${escapeHtml(opt.tipe)}</button>`).join("")}
          </div>
          <label class="kk-tanyo-toggle">
            <input type="checkbox" id="tanyoToggleTrans" checked />
            <span>Tampilkan arti</span>
          </label>
        </div>

        <div class="kk-tanyo-options ${options.length === 1 ? "is-single" : ""}">
          ${options.map((option, idx) => `<article class="res-card kk-option-card" data-option-index="${idx}">
            <div class="kk-option-head">
              <span class="badge">${escapeHtml(option.tipe)}</span>
              <span class="kk-option-num">Opsi ${idx + 1}</span>
            </div>
            <h4 class="kk-option-minang">${withGloss(option.teks_minang, vocabulary)}</h4>
            <div class="kk-gloss-pop" hidden></div>
            <p class="kk-option-arti"><span>Arti Indonesia</span>${escapeHtml(option.arti_indonesia)}</p>
            <div class="act-row">
              <button type="button" data-copy="${escapeHtml(option.teks_minang)}">Salin</button>
              <button type="button" data-say="${escapeHtml(option.teks_minang)}">Dengarkan</button>
              <button type="button" data-save="${escapeHtml(option.teks_minang)}" data-arti="${escapeHtml(option.arti_indonesia)}" data-kato="${escapeHtml(result.target_kato)}"${saveAttrs(option.teks_minang)}>${saveLabel(option.teks_minang)}</button>
              <button type="button" class="kk-practice-btn" data-practice-text="${escapeHtml(option.teks_minang)}">Latih kalimat ini →</button>
            </div>
          </article>`).join("")}
        </div>
        ${vocabulary.length ? `<p class="kk-tanyo-hint">Tip: Klik kata bergaris bawah emas pada kalimat di atas untuk melihat arti dan catatan penggunaannya.</p>` : ""}
      </section>

      ${result.do_dont ? `<section class="kk-tanyo-dodont" style="--stagger:2">
        <div class="res-card kk-dodont-card is-do">
          <div class="kk-dodont-head"><span class="kk-dodont-badge">✓</span><div><span class="badge">Raso jo Pareso</span><h5>Yang bisa dilakukan</h5></div></div>
          <ul>${result.do_dont.lakukan.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        </div>
        <div class="res-card kk-dodont-card is-dont">
          <div class="kk-dodont-head"><span class="kk-dodont-badge">✕</span><div><span class="badge">Jaga Adat</span><h5>Yang perlu dihindari</h5></div></div>
          <ul>${result.do_dont.hindari.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        </div>
      </section>` : ""}

      ${vocabulary.length ? `<section class="res-card kk-tanyo-vocab" style="--stagger:3">
        <div class="kk-vocab-head">
          <div>
            <span class="badge">Kosakata Kunci</span>
            <h5>Diksi penting dalam momen ini</h5>
          </div>
          <small>${vocabulary.length} kata</small>
        </div>
        <div class="kk-vocab-grid">
          ${vocabulary.map((item) => `<div class="kk-vocab-item">
            <div class="kk-vocab-top">
              <strong>${escapeHtml(item.kata)}</strong>
              <span>${escapeHtml(item.arti)}</span>
            </div>
            ${item.catatan ? `<p>${escapeHtml(item.catatan)}</p>` : ""}
            <div class="kk-vocab-actions">
              <button type="button" data-say="${escapeHtml(item.kata)}">Dengarkan</button>
              <button type="button" data-save="${escapeHtml(item.kata)}" data-arti="${escapeHtml(`${item.arti}${item.catatan ? ` — ${item.catatan}` : ""}`)}" data-kato="${escapeHtml(result.target_kato)}" data-jenis="kosakata"${isSaved(item.kata) ? ' class="is-done" disabled' : ""}>${isSaved(item.kata) ? "Tersimpan ✓" : "+ Saku Adat"}</button>
            </div>
          </div>`).join("")}
        </div>
      </section>` : ""}

      <section class="res-card kk-tanyo-petatah" style="--stagger:4">
        <span class="badge">Petatah Kurasi</span>
        <blockquote class="kk-petatah-quote">“${escapeHtml(result.petatah_petitih?.teks || "—")}”</blockquote>
        <p class="kk-petatah-meaning">${escapeHtml(result.petatah_petitih?.makna || "")}</p>
        ${result.petatah_petitih?.teks ? `<div class="act-row">
          <button type="button" data-copy="${escapeHtml(result.petatah_petitih.teks)}">Salin petatah</button>
          <button type="button" data-say="${escapeHtml(result.petatah_petitih.teks)}">Dengarkan</button>
        </div>` : ""}
        ${renderProvenance(result.sumber)}
        ${result.rujukan?.length ? `<details class="kk-tanyo-sources"><summary class="app-note">Lihat sumber rujukan (${result.rujukan.length})</summary><ul>${renderRujukan(result.rujukan)}</ul></details>` : ""}
      </section>
    </div>`;

    // Interactive option filter tabs
    output.querySelectorAll<HTMLButtonElement>("[data-tanyo-filter]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const filter = tab.dataset.tanyoFilter || "all";
        output.querySelectorAll<HTMLButtonElement>("[data-tanyo-filter]").forEach((btn) => {
          const active = btn === tab;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", String(active));
        });
        const grid = output.querySelector<HTMLElement>(".kk-tanyo-options");
        const cards = output.querySelectorAll<HTMLElement>(".kk-option-card");
        cards.forEach((card) => {
          const show = filter === "all" || card.dataset.optionIndex === filter;
          card.hidden = !show;
        });
        grid?.classList.toggle("is-single", filter !== "all" || options.length === 1);
      });
    });

    // Interactive translation toggle (for self-practice reading Minang first)
    output.querySelector<HTMLInputElement>("#tanyoToggleTrans")?.addEventListener("change", (event) => {
      const checked = (event.currentTarget as HTMLInputElement).checked;
      output.querySelectorAll<HTMLElement>(".kk-option-arti").forEach((el) => {
        el.classList.toggle("is-hidden", !checked);
      });
    });

    // Interactive clickable gloss popover inside each option card
    output.querySelectorAll<HTMLButtonElement>(".gloss").forEach((glossBtn) => {
      glossBtn.addEventListener("click", () => {
        const card = glossBtn.closest<HTMLElement>(".kk-option-card");
        const pop = card?.querySelector<HTMLElement>(".kk-gloss-pop");
        if (!card || !pop) return;
        const kata = glossBtn.dataset.glossKata || "";
        const arti = glossBtn.dataset.glossArti || "";
        const catatan = glossBtn.dataset.glossCatatan || "";
        const wasActive = glossBtn.classList.contains("is-active");
        card.querySelectorAll(".gloss.is-active").forEach((el) => el.classList.remove("is-active"));
        if (wasActive) {
          pop.hidden = true;
          return;
        }
        glossBtn.classList.add("is-active");
        pop.innerHTML = `<div class="kk-gloss-pop-body">
          <div><b>${escapeHtml(kata)}</b> · <span>${escapeHtml(arti)}</span>${catatan ? `<small>${escapeHtml(catatan)}</small>` : ""}</div>
          <button type="button" class="kk-gloss-close" aria-label="Tutup detail kata">✕</button>
        </div>`;
        pop.hidden = false;
        pop.querySelector<HTMLButtonElement>(".kk-gloss-close")?.addEventListener("click", () => {
          pop.hidden = true;
          glossBtn.classList.remove("is-active");
        });
      });
    });

    // Jump to Latihan tab with prefilled sentence
    output.querySelectorAll<HTMLButtonElement>("[data-practice-text]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const phrase = btn.dataset.practiceText || "";
        restoreResultPage();
        openAppTab("latihan");
        const input = optional<HTMLTextAreaElement>("#latihInput");
        if (input && phrase) {
          input.value = phrase;
          input.focus();
          setStatus("latihStatus", "Kalimat dari Tanyo Momen dimasukkan. Coba sesuaikan atau langsung kirim untuk dinilai.");
          toast("Kalimat siap dilatih di tab Latihan.");
        }
      });
    });

    revealResult(output, "tanyo");
  };

  const renderEvaluation = (result: Evaluation, text: string) => {
    const output = select<HTMLElement>("#evalResult");
    let highlighted = escapeHtml(text);
    result.diff_checker.forEach((item) => {
      const pattern = new RegExp(`\\b(${escapeRegExp(escapeHtml(item.kata_salah))})\\b`, "gi");
      highlighted = highlighted.replace(pattern, `<del>$1</del><ins>${escapeHtml(item.saran_benar)}</ins>`);
    });
    const metrics: [string, number][] = result.breakdown_skor ? [
      ["Etika Posisi", result.breakdown_skor.etika_posisi],
      ["Kehalusan Diksi", result.breakdown_skor.kehalusan_diksi],
      ["Relevansi Filosofi", result.breakdown_skor.relevansi_filosofi]
    ] : [];
    const alt = result.saran_kalimat_minang || (result as Evaluation & { kalimat_alternatif?: string }).kalimat_alternatif || "";
    const saveState = alt && isSaved(alt);
    const totalScore = result.skor_total ?? 0;
    const scoreTone = totalScore >= 80 ? "is-high" : totalScore >= 60 ? "is-mid" : "is-low";
    const scoreLabel = (value: number) =>
      value >= 85 ? "Sangat Baik"
      : value >= 75 ? "Baik"
      : value >= 60 ? "Cukup Baik"
      : value >= 45 ? "Cukup"
      : "Perlu Diperhalus";

    output.innerHTML = `<div class="kk-eval-wrap">
      <section class="res-card kk-eval-hero" style="--stagger:0">
        ${result.is_teguran_tutur ? `<div class="kk-eval-warning">
          <span class="badge">Teguran langsung · tanpa skor</span>
          <p>Kalimat ini mengandung makian atau ungkapan kasar yang ditujukan kepada lawan bicara.</p>
        </div>` : `<div class="kk-eval-score-grid">
          <div class="ring ${scoreTone}" style="--v:${totalScore}"><span>${scoreLabel(totalScore)}</span></div>
          <div class="kk-eval-summary">
            <div class="kk-eval-badges">
              <span class="badge">${escapeHtml(result.status_etika || "Hasil evaluasi")}</span>
              <span class="kk-tanyo-tag">Target: ${escapeHtml(result.target_kato)}</span>
              ${result.sumber ? `<span class="kk-tanyo-tag is-source">${escapeHtml(result.sumber.includes("gemini") ? "Gemini + Kurasi" : "Kurasi Lokal")}</span>` : ""}
            </div>
            <div class="bars kk-eval-bars">${metrics.map(([label, score]) => `<div class="barline">
              <span>${label}</span><span class="track"><span class="fill" style="width:${score}%"></span></span><span class="kk-bar-qual">${scoreLabel(score)}</span>
            </div>`).join("")}</div>
          </div>
        </div>
        <p class="app-note score-explainer">Penilaian ini adalah panduan latihan dari aturan aplikasi, bukan penilaian adat yang baku. Perhatikan alasan dan koreksinya; hasil dapat berbeda menurut ragam dan konteks.</p>`}
        ${result.pelajaran_tutur ? `<div class="kk-eval-lesson"><span class="badge">Teguran &amp; pelajaran tutur</span><p>${escapeHtml(result.pelajaran_tutur)}</p></div>` : ""}
      </section>

      <section class="res-card kk-eval-diff" style="--stagger:1">
        <div class="kk-eval-diff-head">
          <div>
            <span class="badge">Pareso Kata · Diff Checker</span>
            <h5>${result.diff_checker.length ? `${result.diff_checker.length} koreksi diksi ditemukan` : "Tidak ada kata yang perlu dikoreksi"}</h5>
          </div>
          <div class="kk-tanyo-tabs" role="tablist" aria-label="Mode tampilan koreksi">
            <button type="button" class="is-active" data-diff-mode="highlight" role="tab" aria-selected="true">Sorotan</button>
            <button type="button" data-diff-mode="compare" role="tab" aria-selected="false">Bandingkan</button>
            <button type="button" data-diff-mode="original" role="tab" aria-selected="false">Asli</button>
          </div>
        </div>
        <div class="diff kk-diff-panel" data-diff-panel="highlight">${highlighted}</div>
        <div class="kk-diff-compare" data-diff-panel="compare" hidden>
          <div class="kk-diff-col"><span>Kalimat kamu</span><p>${escapeHtml(text)}</p></div>
          <div class="kk-diff-col is-better"><span>Saran lebih halus</span><p>${escapeHtml(alt || text)}</p></div>
        </div>
        <div class="diff kk-diff-panel" data-diff-panel="original" hidden>${escapeHtml(text)}</div>
        ${result.diff_checker.length ? `<div class="kk-diff-list">
          ${result.diff_checker.map((item) => `<div class="kk-diff-item">
            <div class="kk-diff-pair"><del>${escapeHtml(item.kata_salah)}</del><span aria-hidden="true">→</span><ins>${escapeHtml(item.saran_benar)}</ins></div>
            <p>${escapeHtml(item.alasan)}</p>
          </div>`).join("")}
        </div>` : `<p class="kk-eval-clean">✓ Pilihan kata pada kalimatmu sudah selaras dengan ${escapeHtml(result.target_kato)}.</p>`}
      </section>

      <section class="res-card kk-eval-alt" style="--stagger:2">
        <span class="badge">Rekomendasi Penyampaian</span>
        <h4 class="kk-eval-alt-text">${escapeHtml(alt)}</h4>
        ${result.catatan ? `<p class="app-note">${escapeHtml(result.catatan)}</p>` : ""}
        <div class="act-row">
          <button type="button" class="btn" data-latih-action="perbaiki">Coba perbaiki</button>
          <button type="button" class="btn ghost" data-latih-action="pakai-saran" data-saran="${escapeHtml(alt)}">Pakai saran ini</button>
          <button type="button" class="btn ghost" data-latih-action="contoh">Lihat contoh</button>
          <button type="button" data-copy="${escapeHtml(alt)}">Salin</button>
          <button type="button" data-say="${escapeHtml(alt)}">Dengarkan</button>
          <button type="button" data-latih-action="simpan-saran" data-save-text="${escapeHtml(alt)}" data-save-arti="Saran kalimat dari evaluator" data-save-kato="${escapeHtml(result.target_kato)}"${saveState ? ' class="is-done" disabled' : ""}>${saveState ? "Tersimpan ✓" : "Simpan saran"}</button>
        </div>
        ${renderProvenance(result.sumber)}
        ${result.rujukan?.length ? `<details class="app-note kk-tanyo-sources"><summary>Lihat sumber rujukan (${result.rujukan.length})</summary><ul>${renderRujukan(result.rujukan)}</ul></details>` : ""}
      </section>
    </div>`;

    output.querySelectorAll<HTMLButtonElement>("[data-diff-mode]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const mode = tab.dataset.diffMode || "highlight";
        output.querySelectorAll<HTMLButtonElement>("[data-diff-mode]").forEach((btn) => {
          const active = btn === tab;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", String(active));
        });
        output.querySelectorAll<HTMLElement>("[data-diff-panel]").forEach((panel) => {
          panel.hidden = panel.dataset.diffPanel !== mode;
        });
      });
    });

    revealResult(output, "latihan", select<HTMLElement>("#chat"));
  };

  const renderBedah = (result: BedahResult) => {
    const output = select<HTMLElement>("#bedahResult");
    output.innerHTML = `<div class="res-card">
      <span class="badge">${escapeHtml(result.status_kurasi || "Hasil kurasi")}</span>
      <h4>${escapeHtml(result.ungkapan_asli)}</h4>
      <p><b>Arti harfiah:</b> ${escapeHtml(result.arti_harfiah)}</p>
      <p><b>Makna tersirat:</b> ${escapeHtml(result.makna_tersirat)}</p>
      ${result.makna_kiasan?.length ? `<section class="app-note"><b>Makna kiasan</b><ul>${result.makna_kiasan.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></section>` : ""}
      <p><b>Nuansa:</b> ${escapeHtml(result.nuansa)}</p>
      ${result.nuansa_positif ? `<p><b>Nuansa positif:</b> ${escapeHtml(result.nuansa_positif)}</p>` : ""}
      ${result.nuansa_perlu_diperhatikan ? `<p><b>Catatan konteks:</b> ${escapeHtml(result.nuansa_perlu_diperhatikan)}</p>` : ""}
      ${result.contoh_penggunaan?.length ? `<section class="app-note"><b>Contoh penggunaan</b><ul>${result.contoh_penggunaan.map((item) => `<li>“${escapeHtml(item)}”</li>`).join("")}</ul><small>Contoh ilustratif, bukan kutipan sumber.</small></section>` : ""}
      ${result.konteks_pengguna ? `<p class="app-note"><b>Konteks yang kamu berikan:</b> ${escapeHtml(result.konteks_pengguna)}</p>` : ""}
      ${result.rujukan_kurasi ? `<p><b>Rujukan:</b> ${escapeHtml(result.rujukan_kurasi)}</p>` : ""}
      ${renderProvenance(result.sumber)}
      <p><b>Saran respons:</b> ${escapeHtml(result.saran_respons)}</p>
      ${result.penjelasan_makna ? `<p class="app-note">${escapeHtml(result.penjelasan_makna)}</p>` : ""}
      ${result.rujukan?.length ? `<details><summary class="app-note">Lihat sumber</summary><ul>${renderRujukan(result.rujukan)}</ul></details>` : ""}
      <div class="act-row">
        <button type="button" data-say="${escapeHtml(result.saran_respons)}">Dengarkan</button>
        <button type="button" data-save="${escapeHtml(result.saran_respons)}" data-arti="${escapeHtml(result.makna_tersirat)}" data-kato="Kato Mandaki"${isSaved(result.saran_respons) ? ' class="is-done" disabled' : ""}>${isSaved(result.saran_respons) ? "Tersimpan ✓" : "Simpan ke Saku Adat"}</button>
      </div>
    </div>`;
    revealResult(output, "bedah");
  };

  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SAKU_KEY) || "[]");
    if (Array.isArray(parsed)) saved = parsed as SavedItem[];
  } catch {
    toast("Data Saku Adat tidak bisa dibaca.");
  }
  updateSaku();

  const illustration = (background: string, content: string) =>
    `<svg viewBox="0 0 250 320"><rect width="250" height="320" fill="${background}"/><rect x="10" y="10" width="230" height="300" fill="none" stroke="#E8B53A" stroke-width="1.5" stroke-dasharray="2 6"/>${content}</svg>`;
  const drawings = [
    illustration("#A3151C", '<path d="M40 250h40v-36h40v-36h40v-36h50V70" fill="none" stroke="#F4C54A" stroke-width="8" stroke-linejoin="round"/><path d="M190 70l12 18M190 70l-12 18" stroke="#F4C54A" stroke-width="6"/>'),
    illustration("#17100D", '<g stroke="#F4C54A" stroke-width="7" stroke-linecap="round"><path d="M40 120h170M40 160h170M40 200h170"/></g><g fill="#F4C54A"><path d="M125 100l10 10-10 10-10-10z"/><path d="M125 180l10 10-10 10-10-10z"/></g>'),
    illustration("#5C0F14", '<path d="M40 70h40v36h40v36h40v36h50v36" fill="none" stroke="#F4C54A" stroke-width="8" stroke-linejoin="round"/><path d="M190 250l12-18M190 250l-12-18" stroke="#F4C54A" stroke-width="6"/>'),
    illustration("#D6A12A", '<path d="M30 230C90 230 110 180 130 150S180 90 220 90M30 262C100 262 130 210 150 180S190 124 220 124" fill="none" stroke="#17100D" stroke-width="8" stroke-linecap="round"/>')
  ];
  const svgNamespace = "http://www.w3.org/2000/svg";
  const createSvg = (tag: string, attributes: Record<string, string | number>, parent: SVGElement) => {
    const element = document.createElementNS(svgNamespace, tag);
    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, String(value)));
    parent.appendChild(element);
    return element;
  };
  let seed = 7;
  const random = () => {
    seed |= 0;
    seed = seed + 0x6D2B79F5 | 0;
    let value = Math.imul(seed ^ seed >>> 15, 1 | seed);
    value = value + Math.imul(value ^ value >>> 7, 61 | value) ^ value;
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
  const stars = select<SVGGElement>("#st");
  for (let index = 0; index < 70; index += 1) {
    const star = createSvg("circle", {
      cx: random() * 1600,
      cy: random() * 300,
      r: 0.6 + random() * 1.1,
      fill: "#FFE9B0",
      class: "tw"
    }, stars);
    star.style.animationDelay = `${-random() * 5}s`;
    star.style.animationDuration = `${3 + random() * 4}s`;
    star.style.opacity = String(0.35 + random() * 0.5);
  }
  const glimmers = select<SVGGElement>("#gl");
  for (let index = 0; index < 52; index += 1) {
    const progress = index / 51;
    const spread = 8 + progress * 130;
    const width = 10 + random() * (18 + progress * 80);
    const glimmer = createSvg("rect", {
      x: 1090 + (random() - 0.5) * 2 * spread - width / 2,
      y: 640 + progress * 118,
      width,
      height: 1.6 + progress * 2.2,
      rx: 1.2,
      fill: random() > 0.5 ? "#FFF0B8" : "#FFC94A",
      class: "gt"
    }, glimmers);
    glimmer.style.opacity = String(0.35 + random() * 0.5);
    glimmer.style.animationDelay = `${-random() * 5}s`;
    glimmer.style.animationDuration = `${2.4 + random() * 3}s`;
  }
  const addGrass = (selector: string, xStart: number, xEnd: number, count: number, minHeight: number, maxHeight: number, peak: number) => {
    const group = select<SVGGElement>(selector);
    for (let index = 0; index < count; index += 1) {
      const x = xStart + random() * (xEnd - xStart);
      const nearPeak = 1 - Math.min(1, Math.abs(x - peak) / (xEnd - xStart));
      const height = minHeight + random() * (maxHeight - minHeight) * (0.35 + nearPeak * 0.9);
      const bend = (random() - 0.5) * height * 0.5;
      createSvg("path", {
        d: `M${x - 3} 912Q${x + bend * 0.2} ${912 - height * 0.55} ${x + bend} ${912 - height}Q${x + bend * 0.3 + 3} ${912 - height * 0.5} ${x + 4} 912Z`,
        fill: random() > 0.5 ? "#080403" : "#120906"
      }, group);
    }
  };
  addGrass("#gl1", -30, 560, 150, 40, 130, -30);
  addGrass("#gr1", 1060, 1630, 150, 40, 130, 1630);
  const fireflies = select<SVGGElement>("#ff");
  for (let index = 0; index < 18; index += 1) {
    const group = createSvg("g", { class: "ffl" }, fireflies);
    const x = 100 + random() * 1400;
    const y = 620 + random() * 230;
    createSvg("circle", { cx: x, cy: y, r: 9, fill: "#FFC94A", opacity: 0.22 }, group);
    createSvg("circle", { cx: x, cy: y, r: 2.2, fill: "#FFE9A0" }, group);
    group.style.setProperty("--dx", `${(random() - 0.5) * 60}px`);
    group.style.setProperty("--dy", `${(random() - 0.5) * 40}px`);
    group.style.animationDuration = `${6 + random() * 6}s,${2.5 + random() * 3}s`;
    group.style.animationDelay = `${-random() * 6}s`;
  }
  const katoList = select<HTMLElement>("#kl");
  katoList.innerHTML = KATO_RULES.map((kato, index) => `<a class="row" data-i="${index}" href="#app">
    <i>${["I", "II", "III", "IV"][index]}</i><h3>${escapeHtml(kato.name)}</h3>
    <p>${escapeHtml(kato.ciri)} “${escapeHtml(kato.contoh[0])}”</p>
    <small>${escapeHtml(kato.kepada)}</small><span class="ar">↗</span><span class="ri">${drawings[index]}</span>
  </a>`).join("");
  select<HTMLElement>("#pk").innerHTML = drawings.join("");
  let pointerX = 0;
  let pointerY = 0;
  katoList.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    const preview = select<HTMLElement>("#pk");
    preview.style.transform = `translate3d(${pointerX + 30}px,${pointerY - 160}px,0)`;
  }, { signal });
  katoList.querySelectorAll<HTMLAnchorElement>(".row").forEach((row) => {
    row.addEventListener("pointerenter", () => {
      const index = Number(row.dataset.i);
      const preview = select<HTMLElement>("#pk");
      preview.classList.add("on");
      preview.querySelectorAll("svg").forEach((svg, svgIndex) => svg.classList.toggle("on", svgIndex === index));
    }, { signal });
    row.addEventListener("pointerleave", () => select<HTMLElement>("#pk").classList.remove("on"), { signal });
    row.addEventListener("click", (event) => {
      event.preventDefault();
      const index = Number(row.dataset.i ?? 0);
      const kato = KATO_RULES[index]?.name;
      openAppTab("latihan");
      if (kato) {
        root.querySelector<HTMLButtonElement>(`#roleplayChoices [data-roleplay-kato="${kato}"]`)?.click();
      }
    }, { signal });
  });

  const deck = select<HTMLElement>("#dk");
  select<HTMLElement>("#latihan .top p").textContent = "Pilih dulu lawan bicara sesuai Kato Nan Ampek. Setelah itu, pilih skenario latihan yang cocok atau buat situasimu sendiri.";
  deck.innerHTML = KATO_RULES.map((kato, index) => `<div class="cd" style="--i:${index - 1.5};--zz:${-Math.abs(index - 1.5) * 50}">
    <div class="in"><button type="button" class="fc"><b>${escapeHtml(kato.name)}</b><p>${escapeHtml(kato.contoh[0])}</p><small>Klik untuk membalik</small></button>
    <button type="button" class="fc bk" tabindex="-1"><b>Etika tutur</b><p>${escapeHtml(kato.kepada)}</p><small>${escapeHtml(kato.ciri)}</small></button></div>
  </div>`).join("");
  deck.querySelectorAll<HTMLElement>(".cd").forEach((card) => {
    card.addEventListener("click", () => {
      const inner = required<HTMLElement>(card, ".in");
      inner.style.setProperty("--f", inner.style.getPropertyValue("--f") === "1" ? "0" : "1");
    }, { signal });
  });

  const pituahList = select<HTMLElement>("#pt");
  pituahList.innerHTML = PETATAH_PETITIH.slice(0, 4).map((item, index) => `<div>
    <button type="button" aria-expanded="false" aria-controls="p${index}"><h3>${escapeHtml(item.teks)}</h3><span class="pl" aria-hidden="true">+</span></button>
    <div class="pb" id="p${index}" role="region"><div><div class="g">
      <p><b>Arti harfiah</b>${escapeHtml(item.arti)}</p>
      <p><b>Makna tersirat</b>${escapeHtml(item.makna)}</p>
      <p><b>Nuansa</b>${escapeHtml(item.rujukan)}</p>
    </div></div></div>
  </div>`).join("");
  const setPituahOpen = (button: HTMLButtonElement, open: boolean) => {
    pituahList.querySelectorAll<HTMLButtonElement>("button[aria-controls]").forEach((item) => {
      const isOpen = item === button && open;
      item.setAttribute("aria-expanded", String(isOpen));
      required<HTMLElement>(pituahList, `#${item.getAttribute("aria-controls")}`).classList.toggle("o", isOpen);
    });
  };
  pituahList.querySelectorAll<HTMLButtonElement>("button[aria-controls]").forEach((button) => {
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" || event.pointerType === "pen") setPituahOpen(button, true);
    }, { signal });
  });
  pituahList.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>("button[aria-controls]");
    if (!button) return;
    const shouldOpen = button.getAttribute("aria-expanded") !== "true";
    setPituahOpen(button, shouldOpen);
  }, { signal });
  select<HTMLElement>("#wm").innerHTML = Array.from("Kato").map((letter) => `<s>${letter}</s>`).join("")
    + "<i>" + Array.from("Kito").map((letter) => `<s>${letter}</s>`).join("") + "</i>";
  if (!optional<HTMLElement>("#roleplayAudience")) {
    select<HTMLElement>("#scenarios").insertAdjacentHTML("beforebegin", `<section class="roleplay-audience" id="roleplayAudience" aria-label="Pilih lawan bicara">
      <p class="roleplay-step">1 · Pilih lawan bicara</p>
      <div class="roleplay-choices">
        <button type="button" data-roleplay-kato="Kato Mandaki"><b>Orang tua / Mamak</b><span>Kato Mandaki</span></button>
        <button type="button" data-roleplay-kato="Kato Mandata"><b>Kawan sebaya</b><span>Kato Mandata</span></button>
        <button type="button" data-roleplay-kato="Kato Manurun"><b>Adik / kemenakan</b><span>Kato Manurun</span></button>
        <button type="button" data-roleplay-kato="Kato Malereng"><b>Mintuo / besan</b><span>Kato Malereng</span></button>
      </div>
      <p class="roleplay-selected" id="roleplaySelected" hidden></p>
    </section>`);
  }
  select<HTMLElement>("#scenarios").setAttribute("aria-label", "Pilih skenario latihan");
  select<HTMLElement>("#scenarios").innerHTML = SCENARIOS.map((scenario, index) =>
    `<button type="button" data-scenario="${index}" aria-pressed="false"><b>${escapeHtml(scenario.title)}</b><span>${escapeHtml(scenario.subtitle)}</span><small>${escapeHtml(scenario.tingkat)}</small></button>`
  ).join("");
  select<HTMLElement>("#scenarios").hidden = true;
  if (!optional<HTMLDetailsElement>(".custom-scenario")) {
    select<HTMLElement>("#scenarios").insertAdjacentHTML("afterend", `<details class="custom-scenario">
      <summary>Buat situasi latihan sendiri</summary>
      <div class="custom-scenario-body">
        <label class="fld"><span>Ceritakan situasinya</span><textarea id="customScenarioText" rows="3" maxlength="500" placeholder="Contoh: Saya ingin menjelaskan kepada Mamak bahwa saya belum siap memilih jurusan kuliah." required></textarea></label>
        <div class="fld"><span>Lawan bicara</span><select id="customScenarioLawan"><option value="Mamak / Orang Tua">Mamak / Orang Tua</option><option value="Ninik Mamak / Guru / Tetua">Ninik Mamak / Guru / Tetua</option><option value="Kawan Sebaya">Kawan Sebaya</option><option value="Adik / Kemenakan">Adik / Kemenakan</option><option value="Mintuo / Besan">Mintuo / Besan</option></select></div>
        <button type="button" class="btn" id="startCustomScenario">Mulai latihan</button>
      </div>
    </details>`);
  }
  select<HTMLDetailsElement>(".custom-scenario").hidden = true;

  root.querySelectorAll<HTMLButtonElement>(".app-tabs button").forEach((button) => {
    button.addEventListener("click", () => setTab(button.dataset.pane || "tanyo"), { signal });
  });
  root.querySelectorAll<HTMLButtonElement>("#chips [data-chip]").forEach((button) => {
    button.addEventListener("click", () => {
      select<HTMLInputElement>("#tanyoSituasi").value = button.dataset.chip || "";
      select<HTMLInputElement>("#tanyoSituasi").focus();
    }, { signal });
  });

  root.addEventListener("click", (event) => {
    const t = event.target;
    if (!(t instanceof HTMLElement)) return;
    const retry = t.closest<HTMLButtonElement>("[data-retry]")?.dataset.retry;
    if (retry === "tanyo") { event.preventDefault(); tanyoForm.requestSubmit(); return; }
    if (retry === "bedah") { event.preventDefault(); bedahForm.requestSubmit(); return; }
    if (retry === "latih") { event.preventDefault(); void sendPractice(); return; }

    const example = t.closest<HTMLButtonElement>("#tanyoContoh");
    if (example) {
      event.preventDefault();
      select<HTMLInputElement>("#tanyoSituasi").value = "Saya ingin berterima kasih ke Mamak karena sudah membantu biaya sekolah";
      select<HTMLSelectElement>("#tanyoLawan").value = "Mamak / Orang Tua";
      select<HTMLSelectElement>("#tanyoSaluran").value = "Chat WA";
      setStatus("tanyoStatus", "Contoh dimasukkan. Tekan <b>Carikan kalimat</b>.");
      select<HTMLInputElement>("#tanyoSituasi").focus();
      return;
    }

    const stickySubmit = t.closest<HTMLButtonElement>("[data-submit-form]")?.dataset.submitForm;
    if (stickySubmit) { event.preventDefault(); (root.querySelector("#" + stickySubmit) as HTMLFormElement | null)?.requestSubmit(); return; }
    const trigger = t.closest<HTMLButtonElement>("[data-trigger]")?.dataset.trigger;
    if (trigger === "latihKirim") { event.preventDefault(); void sendPractice(); return; }

    const quick = t.closest<HTMLButtonElement>("[data-quick-reply]")?.dataset.quickReply;
    if (quick) {
      event.preventDefault();
      select<HTMLTextAreaElement>("#latihInput").value = quick;
      void sendPractice(quick);
      return;
    }

    const post = t.closest<HTMLButtonElement>("[data-latih-action]")?.dataset.latihAction;
    if (post === "perbaiki") {
      event.preventDefault();
      restoreResultPage();
      if (lastLatihInput) select<HTMLTextAreaElement>("#latihInput").value = lastLatihInput;
      select<HTMLTextAreaElement>("#latihInput").focus();
      setStatus("latihStatus", "Perbaiki jawabanmu lalu kirim lagi.");
      return;
    }
    if (post === "pakai-saran") {
      event.preventDefault();
      const saran = t.closest<HTMLButtonElement>("[data-latih-action]")?.dataset.saran || "";
      restoreResultPage();
      if (saran) {
        select<HTMLTextAreaElement>("#latihInput").value = saran;
        select<HTMLTextAreaElement>("#latihInput").focus();
        setStatus("latihStatus", "Saran kalimat dimasukkan. Kamu bisa sesuaikan lalu kirim.");
      }
      return;
    }
    if (post === "contoh") {
      event.preventDefault();
      restoreResultPage();
      const contoh = activeScenario?.suggestedResponses?.[0] || "";
      if (contoh) { select<HTMLTextAreaElement>("#latihInput").value = contoh; select<HTMLTextAreaElement>("#latihInput").focus(); setStatus("latihStatus", "Contoh jawaban dimasukkan. Kamu bisa sesuaikan lalu kirim."); }
      return;
    }
    if (post === "simpan-saran") {
      event.preventDefault();
      const btn = t.closest<HTMLButtonElement>("[data-latih-action]");
      if (!btn) return;
      const text = btn.dataset.saveText || "";
      const arti = btn.dataset.saveArti || "";
      const kato = btn.dataset.saveKato || "Saran";
      if (!text) return;
      const already = isSaved(text);
      if (!already) save(text, arti, kato, "kalimat");
      btn.textContent = "Tersimpan";
      btn.classList.add("is-done");
      btn.setAttribute("disabled", "true");
      if (already) toast("Saran sudah ada di Saku Adat.");
      return;
    }
  }, { signal });

  const tanyoForm = select<HTMLFormElement>("#tanyoForm");
  if (!optional<HTMLTextAreaElement>("#tanyoKonteks")) {
    tanyoForm.querySelector(".fld.full")?.insertAdjacentHTML("afterend", `<details class="optional-context fld full"><summary>Tambah konteks (opsional)</summary><label class="fld"><span>Hal khusus yang perlu dipahami</span><textarea id="tanyoKonteks" rows="2" maxlength="500" placeholder="Contoh: saya ingin terdengar tegas tetapi tetap menjaga perasaan"></textarea></label></details>`);
  }
  tanyoForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const situasi = select<HTMLInputElement>("#tanyoSituasi").value.trim();
    if (!situasi) return;
    const button = select<HTMLButtonElement>("#tanyoSubmit");
    const output = select<HTMLElement>("#tanyoResult");
    setLoading(button, true, "Carikan kalimat", "Meracik...");
    setStatus("tanyoStatus", "Sedang meracik kalimat… biasanya &lt; 3 detik.");
    output.innerHTML = skeleton(3);
    try {
      const result = await withProcess("tanyo", () => postJson<TanyoResult>("/api/tanyo-momen", {
        situasi,
        lawanBicara: select<HTMLSelectElement>("#tanyoLawan").value,
        saluran: select<HTMLSelectElement>("#tanyoSaluran").value,
        konteksTambahan: optional<HTMLTextAreaElement>("#tanyoKonteks")?.value.trim()
      }));
      renderTanyo(result);
      setStatus("tanyoStatus", "Selesai. Kamu bisa salin, dengarkan, atau simpan ke Saku Adat.");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal memuat saran.";
      output.innerHTML = inlineError(msg, "tanyo");
      setStatus("tanyoStatus", "Gagal memuat. Coba lagi.");
    } finally {
      setLoading(button, false, "Carikan kalimat", "Meracik...");
    }
  }, { signal });

  let activeMic: Recognition | null = null;
  let trainingText = "";
  const chat = select<HTMLElement>("#chat");
  const evalResult = select<HTMLElement>("#evalResult");
  const scenarioList = select<HTMLElement>("#scenarios");
  const roleplayAudience = select<HTMLElement>("#roleplayAudience");
  const customScenario = select<HTMLDetailsElement>(".custom-scenario");
  const roleplayChoices: Record<Scenario["targetKato"], { title: string; people: string[] }> = {
    "Kato Mandaki": { title: "Orang tua / Mamak", people: ["Mamak / Orang Tua", "Ninik Mamak / Tetua", "Guru"] },
    "Kato Mandata": { title: "Kawan sebaya", people: ["Kawan Sebaya"] },
    "Kato Manurun": { title: "Adik / kemenakan", people: ["Adik", "Kemenakan"] },
    "Kato Malereng": { title: "Mintuo / besan", people: ["Mintuo", "Besan", "Penghulu / pihak yang dihormati"] }
  };
  const chooseRoleplayAudience = (kato: Scenario["targetKato"]) => {
    selectedTrainingKato = kato;
    activeScenario = null;
    turns = 0;
    const choice = roleplayChoices[kato];
    roleplayAudience.querySelectorAll<HTMLButtonElement>("[data-roleplay-kato]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.roleplayKato === kato);
      button.setAttribute("aria-pressed", String(button.dataset.roleplayKato === kato));
    });
    select<HTMLElement>("#roleplaySelected").textContent = `2 · Pilih skenario untuk ${choice.title} (${kato})`;
    select<HTMLElement>("#roleplaySelected").hidden = false;
    const matches = SCENARIOS.map((scenario, index) => ({ scenario, index })).filter(({ scenario }) => scenario.targetKato === kato);
    scenarioList.innerHTML = matches.map(({ scenario, index }) =>
      `<button type="button" data-scenario="${index}" aria-pressed="false"><b>${escapeHtml(scenario.title)}</b><span>${escapeHtml(scenario.subtitle)}</span><small>${escapeHtml(scenario.tingkat)}</small></button>`
    ).join("") + (matches.length > 1 ? `<button type="button" class="scenario-random" data-random-scenario>↻ Situasi lain</button>` : "");
    scenarioList.hidden = false;
    customScenario.hidden = false;
    const lawanSelect = select<HTMLSelectElement>("#customScenarioLawan");
    lawanSelect.innerHTML = choice.people.map((person) => `<option value="${escapeHtml(person)}">${escapeHtml(person)}</option>`).join("");
    chat.innerHTML = `<p class="app-note">Lawan bicara dipilih: ${escapeHtml(choice.title)} · ${escapeHtml(kato)}. Sekarang pilih skenario di atas.</p>`;
    evalResult.innerHTML = '<div class="empty-state" id="latihEmpty"><b>Pilih skenario dulu</b>Setelah skenario dipilih, kirim jawaban untuk melihat skor dan koreksi.</div>';
    refreshRoleplayProgress();
    setQuickReplies([]);
    setStatus("latihStatus", `Lawan bicara dipilih: ${choice.title}. Pilih skenario untuk mulai.`);
  };
  roleplayAudience.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>("[data-roleplay-kato]");
    if (!button) return;
    const kato = button.dataset.roleplayKato as Scenario["targetKato"];
    if (KATO_NAMES.includes(kato)) chooseRoleplayAudience(kato);
  }, { signal });
  const startScenario = (scenario: Scenario) => {
    activeScenario = scenario;
    turns = 0;
    scenarioList.querySelectorAll<HTMLButtonElement>("[data-scenario]").forEach((button) => {
      const selected = Number(button.dataset.scenario) === SCENARIOS.indexOf(scenario);
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    chat.innerHTML = `<p class="app-note roleplay-direction">Kamu berlatih sebagai diri sendiri. Lawan bicara: <b>${escapeHtml(scenario.lawanBicara)}</b> · Target: <b>${escapeHtml(scenario.targetKato)}</b>.</p><div class="turn karakter"><small>${escapeHtml(scenario.lawanBicara)}</small><p>${escapeHtml(scenario.openingLine)}</p><small class="translation">${escapeHtml(scenario.openingTranslation)}</small><button type="button" class="btn ghost speak-turn" data-say="${escapeHtml(scenario.openingLine)}">Dengarkan tuturan Minang</button></div><p class="app-note">Situasi: ${escapeHtml(scenario.situasi)}</p>`;
    evalResult.innerHTML = '<div class="empty-state" id="latihEmpty"><b>Siap dinilai</b>Kirim jawabanmu untuk melihat skor Raso jo Pareso, koreksi, dan contoh lebih pas.</div>';
    refreshRoleplayProgress();
    setQuickReplies(scenario.suggestedResponses || []);
    setStatus("latihStatus", `Target: ${scenario.targetKato}. Giliran 0/${scenario.maxTurns}.`);
    select<HTMLTextAreaElement>("#latihInput").focus();
  };
  scenarioList.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("[data-random-scenario]")) {
      const choices = SCENARIOS.filter((scenario) => scenario.targetKato === selectedTrainingKato && scenario.id !== activeScenario?.id);
      const next = choices[Math.floor(Math.random() * choices.length)];
      if (next) startScenario(next);
      return;
    }
    const button = target.closest<HTMLButtonElement>("[data-scenario]");
    if (!button) return;
    const scenario = SCENARIOS[Number(button.dataset.scenario)];
    if (scenario && scenario.targetKato === selectedTrainingKato) startScenario(scenario);
  }, { signal });

  select<HTMLButtonElement>("#startCustomScenario").addEventListener("click", () => {
    const situasi = select<HTMLTextAreaElement>("#customScenarioText").value.trim();
    if (!situasi) {
      select<HTMLTextAreaElement>("#customScenarioText").focus();
      toast("Ceritakan situasinya dulu.");
      return;
    }
    const lawanBicara = select<HTMLSelectElement>("#customScenarioLawan").value;
    const targetKato = selectedTrainingKato;
    if (!targetKato) {
      toast("Pilih lawan bicara dan Kato Nan Ampek terlebih dahulu.");
      return;
    }
    const opening = targetKato === "Kato Manurun"
      ? {
          minang: /marah|memarahi|menegur|kesal|kecewa/i.test(situasi)
            ? "Kak, Adiak tau Kakak lagi kecewa. Apo nan tajadi? Buliah caritokan elok-elok ka Adiak?"
            : "Kak, ado apo? Adiak siap mandanga. Caritokan ka Adiak yo.",
          indonesia: /marah|memarahi|menegur|kesal|kecewa/i.test(situasi)
            ? "Kak, aku tahu Kakak sedang kecewa. Apa yang terjadi? Boleh ceritakan baik-baik kepada Adik?"
            : "Kak, ada apa? Adik siap mendengarkan. Ceritakan kepada Adik ya."
        }
      : targetKato === "Kato Mandaki"
        ? { minang: "Nak, Mamak ingin mandanga maksud sanak. Sampaikan se elok-eloknyo yo.", indonesia: "Nak, Mamak ingin mendengar maksudmu. Sampaikan sebaik-baiknya ya." }
        : targetKato === "Kato Malereng"
          ? { minang: "Nak, apo nan ka disampaikan? Buliah kito bicarokan elok-elok.", indonesia: "Nak, apa yang ingin disampaikan? Boleh kita bicarakan baik-baik." }
          : { minang: "Sanak, apo nan ka ang sampaikan? Ambo mandanga.", indonesia: "Teman, apa yang ingin kamu sampaikan? Aku mendengarkan." };
    const personaByKato: Record<Scenario["targetKato"], string> = {
      "Kato Mandaki": "Kamu adalah orang tua atau tetua yang dihormati pengguna. Panggil pengguna Nak atau Sanak, jangan panggil dia Mamak.",
      "Kato Mandata": "Kamu adalah teman sebaya pengguna. Gunakan sapaan setara seperti Sanak atau kawan, bukan sapaan kepada orang yang lebih tua.",
      "Kato Manurun": "Kamu adalah adik atau kemenakan yang lebih muda daripada pengguna. Pengguna adalah kakak/orang yang lebih tua. Panggil pengguna Kak/Kakak, dan sebut dirimu Adiak. Jangan menyapa pengguna dengan kata Adik/Adiak.",
      "Kato Malereng": "Kamu adalah mintuo, besan, atau pihak yang dihormati pengguna. Panggil pengguna Nak atau Sanak dan jaga tutur dengan halus."
    };
    startScenario({
      id: `custom-${Date.now()}`,
      title: "Situasi buatan pengguna",
      subtitle: "Latihan sesuai konteks yang kamu tulis",
      icon: "✍️",
      lawanBicara,
      targetKato,
      tingkat: "Sedang",
      situasi,
      tujuanBelajar: `Berlatih menyampaikan maksud dengan ${targetKato} kepada ${lawanBicara}.`,
      openingLine: opening.minang,
      openingTranslation: opening.indonesia,
      characterPersona: `${personaByKato[targetKato]} Perankan ${lawanBicara} secara wajar dalam konteks berikut: ${situasi}. Tanggapi isi dan nada jawaban pengguna secara spesifik, jangan mengulang jawaban tetap. Bila pengguna sopan, balas secara alami dan lanjutkan percakapan. Bila kurang tepat, tunjukkan reaksi yang masuk akal tanpa menghina. Untuk konteks marah/menegur, jangan memancing pertengkaran; beri ruang agar pengguna berlatih menegur dengan tegas tetapi tenang.`,
      balasanBaik: "Iyo, ambo paham maksudmu. Tarimo kasih alah manyampaikannyo jo elok.",
      balasanBuruk: "Cubo sampaikan baliak jo kato nan labiah elok, yo.",
      maxTurns: 3,
      suggestedResponses: []
    });
    select<HTMLDetailsElement>(".custom-scenario").open = false;
  }, { signal });

  const sendPractice = async (override?: string) => {
    const input = select<HTMLTextAreaElement>("#latihInput");
    const text = (override ?? input.value).trim();
    if (!text || !activeScenario) {
      if (!activeScenario) toast("Pilih skenario terlebih dahulu.");
      return;
    }
    if (turns >= activeScenario.maxTurns) {
      toast("Latihan selesai. Pilih skenario lagi untuk ulang.");
      return;
    }
    const scenario = activeScenario;
    turns += 1;
    lastLatihInput = text;
    trainingText = text;
    input.value = "";
    const btn = select<HTMLButtonElement>("#latihKirim");
    setLoading(btn, true, "Kirim jawaban", "Menilai...");
    setStatus("latihStatus", `Menilai jawaban… giliran ${turns}/${scenario.maxTurns}.`);
    evalResult.innerHTML = skeleton(2);
    refreshRoleplayProgress();
    try {
      const result = await withProcess("latihan", () => postJson<Evaluation>("/api/evaluate", {
        pesan: text,
        target: scenario.targetKato,
        lawanBicara: scenario.lawanBicara,
        situasi: scenario.situasi,
        persona: scenario.characterPersona,
        riwayatPercakapan: chat.innerText,
        contohJawabanBaik: scenario.suggestedResponses[0],
        contohBalasanBaik: scenario.balasanBaik,
        contohBalasanBuruk: scenario.balasanBuruk
      }));
      chat.insertAdjacentHTML("beforeend", `<div class="turn"><small>Kamu</small><p>${escapeHtml(text)}</p></div>
        <div class="turn karakter"><small>${escapeHtml(scenario.lawanBicara)}</small><p>${escapeHtml(result.balasan_karakter)}</p><button type="button" class="btn ghost speak-turn" data-say="${escapeHtml(result.balasan_karakter)}">Dengarkan tuturan Minang</button></div>`);
      renderEvaluation(result, text);
      const done = turns >= scenario.maxTurns;
      refreshRoleplayProgress();
      setStatus("latihStatus", done ? `Selesai (${turns}/${scenario.maxTurns}). Kamu bisa coba perbaiki atau pilih skenario lain.` : `Giliran ${turns}/${scenario.maxTurns}. Target tetap: ${scenario.targetKato}.`);
      const qr: string[] = [];
      const alt = result.saran_kalimat_minang || (result as Evaluation & { kalimat_alternatif?: string }).kalimat_alternatif;
      if (alt && alt !== text) qr.push(alt);
      (scenario.suggestedResponses || []).forEach((r) => { if (r && r !== text) qr.push(r); });
      setQuickReplies(qr);
      if (done) evalResult.insertAdjacentHTML("beforeend", '<p class="app-note" style="margin-top:10px"><b>Latihan selesai.</b> Pilih skenario lain untuk lanjut, atau coba perbaiki jawabanmu.</p>');
    } catch (error) {
      turns = Math.max(0, turns - 1);
      refreshRoleplayProgress();
      input.value = text;
      const msg = error instanceof Error ? error.message : "Gagal menilai.";
      evalResult.innerHTML = inlineError(msg, "latih");
      setStatus("latihStatus", "Gagal menilai. Coba lagi.");
    } finally {
      setLoading(btn, false, "Kirim jawaban", "Menilai...");
    }
  };
  select<HTMLButtonElement>("#latihKirim").addEventListener("click", () => void sendPractice(), { signal });
  select<HTMLTextAreaElement>("#latihInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendPractice();
    }
  }, { signal });
  select<HTMLButtonElement>("#micBtn").addEventListener("click", () => {
    if (activeMic) {
      try { activeMic.stop(); } catch { select<HTMLTextAreaElement>("#latihInput").focus(); }
      return;
    }
    const SpeechRecognition = getSpeechConstructor();
    const input = select<HTMLTextAreaElement>("#latihInput");
    if (!SpeechRecognition) {
      input.focus();
      return;
    }
    trainingText = "";
    const recognition = new SpeechRecognition();
    activeMic = recognition;
    recognition.lang = "id-ID";
    recognition.interimResults = true;
    select<HTMLElement>("#micBtn").classList.add("mic-live2");
    select<HTMLElement>("#micLabel").textContent = "Mendengar...";
    speechTimer = setTimeout(() => {
      if (!trainingText && !input.value.trim()) input.focus();
      try { recognition.stop(); } catch { input.focus(); }
    }, 5000);
    recognition.onresult = (result) => {
      let transcript = "";
      for (let index = 0; index < result.results.length; index += 1) transcript += result.results[index][0].transcript;
      input.value = transcript;
      if (transcript.trim() && speechTimer) clearTimeout(speechTimer);
    };
    recognition.onerror = () => input.focus();
    recognition.onend = () => {
      activeMic = null;
      select<HTMLElement>("#micBtn").classList.remove("mic-live2");
      select<HTMLElement>("#micLabel").textContent = "Ucapkan";
      if (speechTimer) clearTimeout(speechTimer);
    };
    try { recognition.start(); } catch {
      activeMic = null;
      select<HTMLElement>("#micLabel").textContent = "Ketik saja";
      input.focus();
    }
  }, { signal });

  const bedahForm = select<HTMLFormElement>("#bedahForm");
  if (!optional<HTMLTextAreaElement>("#bedahKonteks")) {
    bedahForm.querySelector(".fld.full")?.insertAdjacentHTML("afterend", `<label class="fld full"><span>Konteks saat ungkapan didengar (opsional)</span><textarea id="bedahKonteks" rows="2" maxlength="500" placeholder="Contoh: diucapkan Mamak saat keluarga membahas biaya acara"></textarea></label>`);
  }
  bedahForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = select<HTMLTextAreaElement>("#bedahInput").value.trim();
    if (!text) return;
    const button = select<HTMLButtonElement>("#bedahSubmit");
    const output = select<HTMLElement>("#bedahResult");
    setLoading(button, true, "Bedah maknanya", "Membedah...");
    setStatus("bedahStatus", "Sedang membedah makna…");
    output.innerHTML = skeleton(2);
    try {
      const result = await withProcess("bedah", () => postJson<BedahResult>("/api/bedah-pituah", {
        teks: text,
        konteks: optional<HTMLTextAreaElement>("#bedahKonteks")?.value.trim()
      }));
      renderBedah(result);
      setStatus("bedahStatus", "Selesai. Cek makna tersirat sebelum membalas.");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal membedah.";
      output.innerHTML = inlineError(msg, "bedah");
      setStatus("bedahStatus", "Gagal memuat. Coba lagi.");
    } finally {
      setLoading(button, false, "Bedah maknanya", "Membedah...");
    }
  }, { signal });

  const drawer = select<HTMLElement>("#sakuDrawer");
  const openSaku = () => drawer.classList.add("on");
  const closeSaku = () => drawer.classList.remove("on");
  optional<HTMLInputElement>("#sakuSearch")?.addEventListener("input", (e) => { sakuQuery = (e.target as HTMLInputElement).value; updateSaku(); }, { signal });
  optional<HTMLSelectElement>("#sakuFilter")?.addEventListener("change", (e) => { sakuFilter = (e.target as HTMLSelectElement).value; updateSaku(); }, { signal });
  drawer.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    if (t.closest("#sakuGoTanyo")) { closeSaku(); openAppTab("tanyo"); }
  }, { signal });
  const sakuPanel = drawer.querySelector<HTMLElement>(".panel");
  if (sakuPanel && !sakuPanel.querySelector("#sakuDataTools")) {
    sakuPanel.querySelector("#mastery")?.insertAdjacentHTML("beforebegin", `<div id="sakuDataTools" class="saku-data-tools" aria-label="Cadangkan Saku Adat">
      <button type="button" id="exportSaku">Unduh cadangan</button>
      <button type="button" id="importSaku">Pulihkan cadangan</button>
      <input id="importSakuFile" type="file" accept="application/json,.json" hidden>
      <small>Data tetap di perangkatmu. Impor akan menggabungkan simpanan dan melewati duplikat.</small>
    </div>`);
  }
  select<HTMLButtonElement>("#exportSaku").addEventListener("click", () => {
    const backup = { app: "KatoKito", schemaVersion: 1, exportedAt: new Date().toISOString(), items: saved };
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `katokito-saku-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast("Cadangan Saku Adat berhasil diunduh.");
  }, { signal });
  const importButton = select<HTMLButtonElement>("#importSaku");
  const importFile = select<HTMLInputElement>("#importSakuFile");
  importButton.addEventListener("click", () => importFile.click(), { signal });
  importFile.addEventListener("change", async () => {
    const file = importFile.files?.[0];
    importFile.value = "";
    if (!file) return;
    if (file.size > 1_000_000) {
      toast("Berkas cadangan terlalu besar.");
      return;
    }
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const candidate = Array.isArray(parsed) ? parsed : isRecord(parsed) ? parsed.items : null;
      if (!Array.isArray(candidate)) throw new Error("Format cadangan tidak dikenali.");
      const imported = candidate.flatMap((item, index): SavedItem[] => {
        if (!isRecord(item) || typeof item.teks !== "string" || !item.teks.trim() || item.teks.length > 1000) return [];
        const arti = typeof item.arti === "string" ? item.arti.slice(0, 2000) : "";
        const jenis = typeof item.jenis === "string" ? item.jenis.slice(0, 40) : "kalimat";
        const kato = typeof item.kato === "string" ? normalizeKatoName(item.kato) : "Kato Mandaki";
        return [{ id: typeof item.id === "string" ? item.id.slice(0, 100) : `import-${Date.now()}-${index}`, teks: item.teks.trim(), arti, kato, jenis }];
      });
      if (!imported.length) throw new Error("Tidak ada simpanan yang valid di berkas ini.");
      const keys = new Set(saved.map((item) => `${item.jenis}\u0000${item.teks}`));
      const merged = [...saved];
      for (const item of imported) {
        const key = `${item.jenis}\u0000${item.teks}`;
        if (!keys.has(key) && merged.length < 60) {
          merged.push(item);
          keys.add(key);
        }
      }
      localStorage.setItem(SAKU_KEY, JSON.stringify(merged));
      const added = merged.length - saved.length;
      saved = merged;
      updateSaku();
      toast(added ? `${added} simpanan berhasil dipulihkan.` : "Tidak ada simpanan baru; duplikat dilewati atau Saku sudah penuh.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Cadangan tidak dapat dibaca.");
    }
  }, { signal });
  select<HTMLButtonElement>("#openSaku").addEventListener("click", openSaku, { signal });
  select<HTMLAnchorElement>("#navSaku").addEventListener("click", (event) => {
    event.preventDefault();
    openSaku();
  }, { signal });
  root.querySelectorAll<HTMLElement>("[data-close-saku]").forEach((element) => {
    element.addEventListener("click", closeSaku, { signal });
  });
  select<HTMLElement>("#sakuList").addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>("[data-del]");
    if (!button) return;
    const next = saved.filter((_, index) => index !== Number(button.dataset.del));
    try {
      localStorage.setItem(SAKU_KEY, JSON.stringify(next));
      saved = next;
      updateSaku();
      toast("Dihapus dari Saku Adat.");
    } catch {
      toast("Saku Adat tidak bisa diperbarui di browser ini.");
    }
  }, { signal });
  root.querySelectorAll<HTMLAnchorElement>(".hd nav a[href='#top'], #go, .ft a[href='#top']").forEach((link) => {
    link.setAttribute("href", "#app");
  });
  optional<HTMLAnchorElement>(".ft a[href='#app']")?.addEventListener("click", (event) => {
    event.preventDefault();
    openAppTab("tanyo");
  }, { signal });

  const header = select<HTMLElement>("#hd");
  const hero = select<HTMLElement>(".hero");
  const scene = select<HTMLElement>("#sc3");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const onScroll = () => {
    header.classList.toggle("sc", window.scrollY > 50);
    hero.style.setProperty("--sy", String(window.scrollY));
  };
  window.addEventListener("scroll", onScroll, { passive: true, signal });
  if (!reducedMotion) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      targetX = (event.clientX - rect.left) / rect.width * 2 - 1;
      targetY = (event.clientY - rect.top) / rect.height * 2 - 1;
    }, { passive: true, signal });
    hero.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
    }, { signal });
    const animateScene = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      scene.style.setProperty("--ry", `${(currentX * 5).toFixed(2)}deg`);
      scene.style.setProperty("--rx", `${(-currentY * 3.5).toFixed(2)}deg`);
      frame = window.requestAnimationFrame(animateScene);
    };
    frame = window.requestAnimationFrame(animateScene);
  }

  return () => {
    listeners.abort();
    closeProcess();
    resultPage?.remove();
    featureBar?.remove();
    themeBtn?.remove();
    navPill?.remove();
    document.body.classList.remove("kk-feature-mode", "kk-theme-senja");
    delete document.body.dataset.feature;
    if (frame) window.cancelAnimationFrame(frame);
    if (toastTimer) clearTimeout(toastTimer);
    if (speechTimer) clearTimeout(speechTimer);
    activeMic?.stop();
  };
}
