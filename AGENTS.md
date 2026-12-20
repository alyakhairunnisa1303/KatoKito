# AGENTS.md (KatoKito)

## Project facts (verify before changing)
- Next.js 14 App Router + TypeScript + React + Tailwind (`package.json`). No test runner and no CI/workflows.
- `PRD.md` is the main product spec, but it contains two sections: "RasoAI v4.1" (top) and "KatoKito PRD FINAL v1.0" (later). Follow the **KatoKito** naming/constraints used by the code; when they conflict, trust executable code + the KatoKito section.
- `README.md` is a UTF-16LE placeholder; `index.html` is the original standalone design/reference. Do not treat either as runtime source.

## Architecture / where to edit
- Runtime UI entry is `src/app/page.tsx`: it injects `LEGACY_MARKUP` (`src/data/legacyMarkup.ts`) via `dangerouslySetInnerHTML` and hydrates behavior with `attachLegacyExperience()` (`src/components/legacyExperience.ts`).
- Most UI/interaction changes happen in `src/data/legacyMarkup.ts` + `src/components/legacyExperience.ts` (and `src/app/legacy.css` / `src/app/globals.css`), not in typical React component trees.
- `src/components/DapurAI.tsx`, `EvaluatorCard.tsx`, `ScoreRing.tsx`, `VoiceInput.tsx` exist but are not wired into the app routes/page; don't assume they are live UI.
- API routes (App Router): `src/app/api/tanyo-momen/route.ts`, `src/app/api/evaluate/route.ts`, `src/app/api/bedah-pituah/route.ts`.
- Cultural/runtime knowledge source is `src/data/knowledge.ts` (exports rules, kosakata, petatah, RAG context helpers). `src/lib/rag.ts` builds prompt/context and calls Gemini. `src/data/knowledge_base.json` is a data artifact and is not imported by runtime code.
- Saku Adat persistence key is `katokito_saku_v1` in `localStorage` (see `legacyExperience.ts`).

## Locked product constraints
- Mobile-first web app, no login, no backend DB/cloud persistence.
- Keep 3+1 IA/naming: **Tanyo Momen** (default), **Latihan / Roleplay**, **Bedah Pituah**, drawer **Saku Adat**.
- Domain terms: **Kato Nan Ampek** = `Mandaki`, `Mandata`, `Manurun`, `Malereang/Malereng` (naming is inconsistent in code/PRD; follow local file convention). Evaluation framing = **Raso jo Pareso**.
- Preserve API contracts for the three POST endpoints above. Ground outputs in curated local knowledge; never invent petatah or present unverified cultural claims as fact.
- Demo safety: target <3s responses; STT falls back to text input after ~5s with no modal error. Keep the footer disclaimer.

## Run / validate
- Install: `npm install`
- Dev server: `npm run dev`
- Checks (only configured checks): `npm run lint`, `npm run typecheck`, `npm run build`
- Prod run: `npm run start` (after build)
- Gemini is optional: set `GEMINI_API_KEY` (or `GOOGLE_GENERATIVE_AI_API_KEY`) and optionally `GEMINI_MODEL` in `.env.local` (see `.env.example`). Routes must keep local rule-based fallbacks when Gemini is unavailable.
- Known repo issue: `.eslintrc.json` currently contains duplicated JSON objects (invalid JSON); be careful when changing lint config.
