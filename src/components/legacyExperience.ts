import { KATO_NAN_AMPEK, PETATAH_PETITIH, normalizeKatoName } from "@/data/knowledge";
import { SCENARIOS, type Scenario } from "@/data/scenarios";
import type { Evaluation } from "@/app/api/evaluate/route";

type Kosa = { kata: string; arti: string; catatan: string };
type TanyoResult = {
  target_kato: string;
  alasan_kato: string;
  opsi_kalimat: { tipe: string; teks_minang: string; arti_indonesia: string }[];
  kosakata_kunci: Kosa[];
  petatah_petitih: { teks: string; makna: string };
};
type BedahResult = {
  ungkapan_asli: string;
  arti_harfiah: string;
  makna_tersirat: string;
  nuansa: string;
  saran_respons: string;
  rujukan_kurasi?: string;
  status_kurasi?: string;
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

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function required<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Missing KatoKito element: ${selector}`);
  return element;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const data: unknown = await response.json();
  if (!response.ok) {
    const message = isRecord(data) && typeof data.error === "string" ? data.error : "Permintaan gagal.";
    throw new Error(message);
  }
  return data as T;
}

type ProcessMode = "tanyo" | "latihan" | "bedah";
const PROCESS_STEPS: Record<ProcessMode, { title: string; detail: string; labels: string[] }> = {
  tanyo: {
    title: "Meracik kalimat sopan",
    detail: "Menyiapkan dua pilihan tutur yang sesuai momen.",
    labels: ["Membaca situasi & lawan bicara", "Menyiapkan rujukan tutur", "AI meracik dua pilihan kalimat", "Guardrail & validasi akhir"]
  },
  latihan: {
    title: "Menilai tutur kamu",
    detail: "Menimbang etika, diksi, dan koreksi kata demi kata.",
    labels: ["Membaca kalimat & skenario", "Menyiapkan rujukan penilaian", "AI menilai etika & diksi", "Guardrail & kunci hasil"]
  },
  bedah: {
    title: "Membedah makna pituah",
    detail: "Mengurai kiasan dan menjaga makna tetap pada kurasi.",
    labels: ["Membaca ungkapan adat", "Mencocokkan kurasi petatah", "AI mengurai makna", "Guardrail & respons sopan"]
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
    output += `<span class="gloss" title="${escapeHtml(`${entry.arti} — ${entry.catatan}`)}">${escapeHtml(value)}</span>`;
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
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  let speechTimer: ReturnType<typeof setTimeout> | undefined;
  let frame = 0;
  let activeScenario: Scenario | null = null;
  let turns = 0;
  let saved: SavedItem[] = [];
  let processOverlay: HTMLElement | null = null;
  const appSection = optional<HTMLElement>("#app");
  const heroSection = optional<HTMLElement>("#top");
  if (appSection && heroSection) heroSection.after(appSection);
  const renderProcess = (mode: ProcessMode, active: number, done = false, elapsed?: number) => {
    const process = PROCESS_STEPS[mode];
    if (!processOverlay) {
      processOverlay = document.createElement("div");
      processOverlay.className = "kk-process-backdrop";
      processOverlay.setAttribute("role", "dialog");
      processOverlay.setAttribute("aria-modal", "true");
      processOverlay.setAttribute("aria-labelledby", "kk-process-title");
      document.body.append(processOverlay);
    }
    const current = Math.min(active, process.labels.length - 1);
    const pct = done ? 100 : Math.min(96, Math.round(((active + 0.4) / process.labels.length) * 100));
    processOverlay.innerHTML = `<section class="kk-process-card">
      <header class="kk-process-head"><span class="kk-process-icon">${done ? "✓" : "⚙"}</span><div class="kk-process-intro">
        <span class="kk-process-eyebrow">${done ? "Proses selesai" : "Dapur AI sedang bekerja"}</span>
        <h2 id="kk-process-title">${process.title}</h2><p>${process.detail}</p>
        <small>Mamak Digital · ${mode === "tanyo" ? "Generator" : mode === "latihan" ? "Evaluator" : "Penerjemah Adat"}</small>
      </div><span class="kk-process-count">${done ? `${((elapsed || 0) / 1000).toFixed(1)}s` : `${active + 1}/${process.labels.length}`}</span></header>
      <div class="kk-process-progress"><span style="width:${pct}%"></span></div>
      <div class="kk-process-current"><b>${done ? "Hasil siap ditampilkan" : process.labels[current]}</b>
        <p>${done ? "KatoKito menyajikan hasil setelah semua tahap selesai." : "Mamak sedang mengerjakan tahap ini..."}</p>
      </div><ol class="kk-process-list">${process.labels.map((label, index) => {
        const complete = done || index < active;
        const running = !done && index === active;
        return `<li class="${running ? "is-running" : ""}"><i>${complete ? "✓" : index + 1}</i><span>${label}</span>${running ? "<small>berjalan</small>" : ""}</li>`;
      }).join("")}</ol>
      <footer class="kk-process-foot"><span>Kurasi budaya · validasi hasil</span><span>${done ? "Tahap selesai" : "Tahapan berjalan berurutan"}</span></footer>
    </section>`;
  };
  const closeProcess = () => { processOverlay?.remove(); processOverlay = null; };
  const withProcess = async <T,>(mode: ProcessMode, task: () => Promise<T>): Promise<T> => {
    const started = Date.now();
    renderProcess(mode, 0);
    await delay(320);
    renderProcess(mode, 1);
    await delay(280);
    renderProcess(mode, 2);
    try {
      const result = await task();
      renderProcess(mode, 3);
      await delay(240);
      renderProcess(mode, 4, true, Date.now() - started);
      await delay(520);
      closeProcess();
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
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast("Tersalin.");
    } catch {
      toast("Blok teksnya lalu salin manual.");
    }
  };
  const setTab = (name: string) => {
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
  };
  const openAppTab = (name: string) => {
    setTab(name);
    appSection?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const revealResult = (element: HTMLElement) => {
    window.requestAnimationFrame(() => element.scrollIntoView({ behavior: "smooth", block: "center" }));
  };
  root.querySelectorAll<HTMLAnchorElement>(".hd nav a[href='#app']").forEach((link) => {
    link.dataset.mode = "tanyo";
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openAppTab("tanyo");
    }, { signal });
  });
  optional<HTMLAnchorElement>("#go")?.addEventListener("click", (event) => {
    event.preventDefault();
    openAppTab("tanyo");
  }, { signal });
  const updateSaku = () => {
    const sakuCount = optional<HTMLElement>("#sakuCount");
    if (sakuCount) sakuCount.textContent = String(saved.length);
    select<HTMLElement>("#sakuList").innerHTML = saved.length
      ? saved.map((item, index) => `<div class="saku-item">
          <span class="badge">${escapeHtml(item.kato)}</span>
          <b>${escapeHtml(item.teks)}</b>
          <small>${escapeHtml(item.arti || "")}</small>
          <button type="button" data-del="${index}">Hapus</button>
        </div>`).join("")
      : '<p class="app-note">Belum ada simpanan.</p>';

    const counts = Object.fromEntries(KATO_NAMES.map((name) => [name, 0])) as Record<string, number>;
    saved.forEach((item) => {
      const name = KATO_NAMES.find((kato) => item.kato.includes(kato.replace("Kato ", "")));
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
  select<HTMLElement>("#app").addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const button = target.closest<HTMLButtonElement>("[data-copy], [data-say], [data-save]");
    if (!button) return;
    if (button.dataset.copy) void copy(button.dataset.copy);
    if (button.dataset.say) speak(button.dataset.say);
    if (button.dataset.save) save(button.dataset.save, button.dataset.arti || "", button.dataset.kato || "Kato Mandaki");
  }, { signal });

  const renderTanyo = (result: TanyoResult) => {
    const output = select<HTMLElement>("#tanyoResult");
    const vocabulary = result.kosakata_kunci || [];
    output.innerHTML = `<div class="res-card">
      <span class="badge">${escapeHtml(result.target_kato)}</span>
      <p>${escapeHtml(result.alasan_kato)}</p>
    </div>
    ${result.opsi_kalimat.map((option) => `<div class="res-card">
      <span class="badge">${escapeHtml(option.tipe)}</span>
      <h4>${withGloss(option.teks_minang, vocabulary)}</h4>
      <p>${escapeHtml(option.arti_indonesia)}</p>
      <div class="act-row">
        <button type="button" data-copy="${escapeHtml(option.teks_minang)}">Salin</button>
        <button type="button" data-say="${escapeHtml(option.teks_minang)}">Dengarkan</button>
        <button type="button" data-save="${escapeHtml(option.teks_minang)}" data-arti="${escapeHtml(option.arti_indonesia)}" data-kato="${escapeHtml(result.target_kato)}">Simpan ke Saku Adat</button>
      </div>
    </div>`).join("")}
    <div class="res-card">
      <span class="badge">Kosakata kurasi · klik untuk simpan</span>
      <div class="act-row">${vocabulary.map((item) => `<button type="button" data-save="${escapeHtml(item.kata)}" data-arti="${escapeHtml(`${item.arti} — ${item.catatan}`)}" data-kato="${escapeHtml(result.target_kato)}">${escapeHtml(item.kata)} · ${escapeHtml(item.arti)}</button>`).join("")}</div>
    </div>
    <div class="res-card">
      <span class="badge">Petatah kurasi</span>
      <h4>${escapeHtml(result.petatah_petitih.teks)}</h4>
      <p>${escapeHtml(result.petatah_petitih.makna)}</p>
    </div>`;
    revealResult(output);
  };
  const renderEvaluation = (result: Evaluation, text: string) => {
    const output = select<HTMLElement>("#evalResult");
    let highlighted = escapeHtml(text);
    result.diff_checker.forEach((item) => {
      const pattern = new RegExp(`\\b(${escapeRegExp(escapeHtml(item.kata_salah))})\\b`, "gi");
      highlighted = highlighted.replace(pattern, `<del>$1</del><ins>${escapeHtml(item.saran_benar)}</ins>`);
    });
    const metrics = [
      ["Etika Posisi", result.breakdown_skor.etika_posisi],
      ["Kehalusan Diksi", result.breakdown_skor.kehalusan_diksi],
      ["Relevansi Filosofi", result.breakdown_skor.relevansi_filosofi]
    ];
    output.innerHTML = `<div class="res-card">
      <div class="score-wrap">
        <div class="ring" style="--v:${result.skor_total}"><span>${result.skor_total}</span></div>
        <div class="bars">${metrics.map(([label, score]) => `<div class="barline">
          <span>${label}</span><span class="track"><span class="fill" style="width:${score}%"></span></span><span>${score}</span>
        </div>`).join("")}</div>
      </div>
      <p><b>${escapeHtml(result.status_etika)} · Target ${escapeHtml(result.target_kato)}</b></p>
      <div class="diff">${highlighted}</div>
      ${result.diff_checker.map((item) => `<p><del>${escapeHtml(item.kata_salah)}</del> → <ins>${escapeHtml(item.saran_benar)}</ins>: ${escapeHtml(item.alasan)}</p>`).join("")}
      <p>${escapeHtml(result.saran_kalimat_minang)}</p>
      <div class="act-row">
        <button type="button" data-say="${escapeHtml(result.saran_kalimat_minang)}">Dengarkan contoh</button>
        <button type="button" data-save="${escapeHtml(result.saran_kalimat_minang)}" data-arti="Saran kalimat dari evaluator" data-kato="${escapeHtml(result.target_kato)}">Simpan ke Saku Adat</button>
      </div>
    </div>`;
    revealResult(output);
  };
  const renderBedah = (result: BedahResult) => {
    const output = select<HTMLElement>("#bedahResult");
    output.innerHTML = `<div class="res-card">
      <span class="badge">${escapeHtml(result.status_kurasi || "Hasil kurasi")}</span>
      <h4>${escapeHtml(result.ungkapan_asli)}</h4>
      <p><b>Arti harfiah:</b> ${escapeHtml(result.arti_harfiah)}</p>
      <p><b>Makna tersirat:</b> ${escapeHtml(result.makna_tersirat)}</p>
      <p><b>Nuansa:</b> ${escapeHtml(result.nuansa)}</p>
      ${result.rujukan_kurasi ? `<p><b>Rujukan:</b> ${escapeHtml(result.rujukan_kurasi)}</p>` : ""}
      <div class="act-row">
        <button type="button" data-say="${escapeHtml(result.saran_respons)}">Dengarkan</button>
        <button type="button" data-save="${escapeHtml(result.saran_respons)}" data-arti="${escapeHtml(result.makna_tersirat)}" data-kato="Kato Mandaki">Simpan ke Saku Adat</button>
      </div>
    </div>`;
    revealResult(output);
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
  katoList.querySelectorAll<HTMLElement>(".row").forEach((row) => {
    row.addEventListener("pointerenter", () => {
      const index = Number(row.dataset.i);
      const preview = select<HTMLElement>("#pk");
      preview.classList.add("on");
      preview.querySelectorAll("svg").forEach((svg, svgIndex) => svg.classList.toggle("on", svgIndex === index));
    }, { signal });
    row.addEventListener("pointerleave", () => select<HTMLElement>("#pk").classList.remove("on"), { signal });
  });

  const deck = select<HTMLElement>("#dk");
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
  select<HTMLElement>("#scenarios").innerHTML = SCENARIOS.map((scenario, index) =>
    `<button type="button" data-scenario="${index}">${escapeHtml(scenario.title)}</button>`
  ).join("");

  root.querySelectorAll<HTMLButtonElement>(".app-tabs button").forEach((button) => {
    button.addEventListener("click", () => setTab(button.dataset.pane || "tanyo"), { signal });
  });
  root.querySelectorAll<HTMLButtonElement>("#chips [data-chip]").forEach((button) => {
    button.addEventListener("click", () => {
      select<HTMLInputElement>("#tanyoSituasi").value = button.dataset.chip || "";
      select<HTMLInputElement>("#tanyoSituasi").focus();
    }, { signal });
  });

  const tanyoForm = select<HTMLFormElement>("#tanyoForm");
  tanyoForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const situasi = select<HTMLInputElement>("#tanyoSituasi").value.trim();
    if (!situasi) return;
    const button = select<HTMLButtonElement>("#tanyoSubmit");
    button.disabled = true;
    button.textContent = "Meracik...";
    try {
      const result = await withProcess("tanyo", () => postJson<TanyoResult>("/api/tanyo-momen", {
        situasi,
        lawanBicara: select<HTMLSelectElement>("#tanyoLawan").value,
        saluran: select<HTMLSelectElement>("#tanyoSaluran").value
      }));
      renderTanyo(result);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal memuat saran.");
    } finally {
      button.disabled = false;
      button.textContent = "Carikan kalimat";
    }
  }, { signal });

  let activeMic: Recognition | null = null;
  let trainingText = "";
  const chat = select<HTMLElement>("#chat");
  const evalResult = select<HTMLElement>("#evalResult");
  select<HTMLElement>("#scenarios").addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>("[data-scenario]");
    if (!button) return;
    activeScenario = SCENARIOS[Number(button.dataset.scenario)] || null;
    turns = 0;
    if (!activeScenario) return;
    chat.innerHTML = `<div class="turn karakter"><small>${escapeHtml(activeScenario.lawanBicara)}</small><p>${escapeHtml(activeScenario.openingLine)}</p></div>`;
    evalResult.innerHTML = "";
    select<HTMLTextAreaElement>("#latihInput").focus();
  }, { signal });

  const sendPractice = async (override?: string) => {
    const input = select<HTMLTextAreaElement>("#latihInput");
    const text = (override ?? input.value).trim();
    if (!text || !activeScenario || turns >= activeScenario.maxTurns) {
      if (!activeScenario) toast("Pilih skenario terlebih dahulu.");
      return;
    }
    turns += 1;
    trainingText = text;
    input.value = "";
    select<HTMLButtonElement>("#latihKirim").disabled = true;
    try {
      const result = await withProcess("latihan", () => postJson<Evaluation>("/api/evaluate", {
        pesan: text,
        target: activeScenario.targetKato,
        lawanBicara: activeScenario.lawanBicara,
        situasi: activeScenario.situasi,
        persona: activeScenario.characterPersona,
        contohJawabanBaik: activeScenario.suggestedResponses[0],
        contohBalasanBaik: activeScenario.balasanBaik,
        contohBalasanBuruk: activeScenario.balasanBuruk
      }));
      chat.insertAdjacentHTML("beforeend", `<div class="turn"><small>Kamu</small><p>${escapeHtml(text)}</p></div>
        <div class="turn karakter"><small>${escapeHtml(activeScenario.lawanBicara)}</small><p>${escapeHtml(result.balasan_karakter)}</p></div>`);
      renderEvaluation(result, text);
      if (turns < activeScenario.maxTurns) toast(`Giliran ${turns} dari ${activeScenario.maxTurns}`);
    } catch (error) {
      input.value = text;
      toast(error instanceof Error ? error.message : "Gagal menilai.");
    } finally {
      select<HTMLButtonElement>("#latihKirim").disabled = false;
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
    const micBtn = select<HTMLElement>("#micBtn");
    const micLabel = select<HTMLElement>("#micLabel");
    const micStatus = optional<HTMLElement>("#micStatus");
    const input = select<HTMLTextAreaElement>("#latihInput");
    if (activeMic) {
      try { activeMic.stop(); } catch { input.focus(); }
      return;
    }
    const SpeechRecognition = getSpeechConstructor();
    if (!SpeechRecognition) {
      toast("Browser ini belum mendukung pengenalan suara. Silakan ketik langsung.");
      input.focus();
      return;
    }
    trainingText = "";
    const recognition = new SpeechRecognition();
    activeMic = recognition;
    recognition.lang = "id-ID";
    recognition.interimResults = true;
    micBtn.classList.add("mic-live2");
    micLabel.textContent = "Mendengar...";
    if (micStatus) {
      micStatus.hidden = false;
      micStatus.textContent = "Mendengarkan... silakan berbicara";
    }
    const resetSilenceTimer = () => {
      if (speechTimer) clearTimeout(speechTimer);
      speechTimer = setTimeout(() => {
        if (!trainingText && !input.value.trim()) {
          toast("Belum ada suara terdeteksi. Silakan ketik atau coba ucapkan lagi.");
          input.focus();
        }
        try { recognition.stop(); } catch { input.focus(); }
      }, 5000);
    };
    resetSilenceTimer();
    recognition.onresult = (result) => {
      let transcript = "";
      for (let index = 0; index < result.results.length; index += 1) transcript += result.results[index][0].transcript;
      const cleaned = transcript.trim();
      if (cleaned) {
        trainingText = cleaned;
        input.value = transcript;
        if (micStatus) micStatus.textContent = `Terdeteksi: "${cleaned}"`;
        resetSilenceTimer();
      }
    };
    recognition.onerror = () => {
      if (micStatus) micStatus.hidden = true;
      toast("Mikrofon tidak menangkap suara. Silakan ketik langsung.");
      input.focus();
    };
    recognition.onend = () => {
      activeMic = null;
      micBtn.classList.remove("mic-live2");
      micLabel.textContent = "Ucapkan";
      if (micStatus) micStatus.hidden = true;
      if (speechTimer) clearTimeout(speechTimer);
    };
    try { recognition.start(); } catch {
      activeMic = null;
      micBtn.classList.remove("mic-live2");
      micLabel.textContent = "Ketik saja";
      if (micStatus) micStatus.hidden = true;
      input.focus();
    }
  }, { signal });

  const bedahForm = select<HTMLFormElement>("#bedahForm");
  bedahForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = select<HTMLTextAreaElement>("#bedahInput").value.trim();
    if (!text) return;
    const button = select<HTMLButtonElement>("#bedahSubmit");
    button.disabled = true;
    button.textContent = "Membedah...";
    try {
      const result = await withProcess("bedah", () => postJson<BedahResult>("/api/bedah-pituah", { teks: text }));
      renderBedah(result);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal membedah.");
    } finally {
      button.disabled = false;
      button.textContent = "Bedah maknanya";
    }
  }, { signal });

  const drawer = select<HTMLElement>("#sakuDrawer");
  const openSaku = () => drawer.classList.add("on");
  const closeSaku = () => drawer.classList.remove("on");
  optional<HTMLButtonElement>("#openSaku")?.addEventListener("click", openSaku, { signal });
  optional<HTMLAnchorElement>("#navSaku")?.addEventListener("click", (event) => {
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
  root.querySelectorAll<HTMLAnchorElement>(".hd nav a[href='#app'], .hd .cta, .ft a[href='#app']").forEach((link) => {
    link.addEventListener("click", () => setTimeout(() => select<HTMLInputElement>("#tanyoSituasi").focus({ preventScroll: true }), 400), { signal });
  });

  const header = select<HTMLElement>("#hd");
  const THEME_KEY = "katokito_theme_v1";
  const themeBtn = optional<HTMLButtonElement>("#themeToggle");
  const sunIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const moonIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const applyTheme = (theme: "dark" | "light") => {
    document.documentElement.dataset.theme = theme;
    if (!themeBtn) return;
    const isDark = theme === "dark";
    const ico = themeBtn.querySelector<HTMLElement>(".theme-ico");
    if (ico) ico.innerHTML = isDark ? sunIcon : moonIcon;
    const label = isDark ? "Ganti ke tema terang" : "Ganti ke tema gelap";
    themeBtn.setAttribute("aria-label", label);
    themeBtn.setAttribute("title", label);
    themeBtn.setAttribute("aria-pressed", String(isDark));
  };
  let initialTheme: "dark" | "light" = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  try {
    const storedTheme = localStorage.getItem(THEME_KEY);
    if (storedTheme === "dark" || storedTheme === "light") initialTheme = storedTheme;
  } catch {
    // ignore storage errors
  }
  applyTheme(initialTheme);
  themeBtn?.addEventListener("click", () => {
    const nextTheme: "dark" | "light" = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch {
      // ignore storage errors
    }
  }, { signal });
  const hero = select<HTMLElement>(".hero");
  const scene = select<HTMLElement>("#sc3");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const onScroll = () => {
    header.classList.toggle("sc", window.scrollY > 24);
    hero.style.setProperty("--sy", String(window.scrollY));
  };
  onScroll();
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
    if (frame) window.cancelAnimationFrame(frame);
    if (toastTimer) clearTimeout(toastTimer);
    if (speechTimer) clearTimeout(speechTimer);
    activeMic?.stop();
  };
}
