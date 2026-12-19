# AGENTS.md (KatoKito)

## Project status
- The app is a Next.js App Router project using TypeScript, React, and Tailwind CSS.
- UI entrypoint: `src/app/page.tsx`; layout and global styles: `src/app/layout.tsx` and `src/app/globals.css`.
- `index.html` is preserved as the original standalone design/source reference; the Next.js page renders its recovered markup and styling.
- API routes: `src/app/api/tanyo-momen/route.ts`, `src/app/api/evaluate/route.ts`, and `src/app/api/bedah-pituah/route.ts`.
- Curated cultural data is in `src/data/knowledge_base.json` (60 vocabulary entries and 20 petatah-petitih); `src/data/knowledge.ts` types and prepares it for Mini-RAG.
- No test runner or CI is configured. `npm run lint`, `npm run typecheck`, and `npm run build` are the available checks.
- `KatoLoka.html` and `KatoLoka (export).md` are design references; do not edit them when improving the app.

## Sources of truth
- `PRD.md` is the authoritative product/technical spec (Tekinfo Hackathon 2026, FINAL v1.0).
- `README.md` is a UTF-16LE placeholder; prefer `PRD.md`.
- The product name is **KatoKito**.

## Locked product constraints (PRD)
- Mobile-first web app, no login, and no backend database/cloud persistence. Saved items use browser `localStorage` (`katokito_saku_v1`, "Saku Adat").
- Keep the 3+1 IA and naming: **"Tanyo Momen"** (default), **"Latihan / Roleplay"**, **"Bedah Pituah"**, drawer **"Saku Adat"**.
- Domain terms: **Kato Nan Ampek** = `Mandaki`, `Mandata`, `Manurun`, `Malereang`; evaluation framing = **"Raso jo Pareso"**.
- Preserve the API contracts in PRD §5: `POST /api/tanyo-momen`, `POST /api/evaluate`, and `POST /api/bedah-pituah`. Ground generation in the local knowledge base; do not present unverified cultural claims as fact.
- Demo safety: target under 3 seconds for responses; STT falls back to the text field after about 5 seconds without a capture, without a modal error. Keep the footer disclaimer from PRD §6.
- Visual direction: Warm Ivory `#FAF8F5`, Marawa Maroon `#7A1C1C`, Songket Gold `#D4A017`, Charcoal `#1E1E1E`; Plus Jakarta Sans and Lora.

## Run and validate
- Install dependencies: `npm install`
- Start development server: `npm run dev`
- Production build: `npm run build`
- Type-check: `npm run typecheck`
- Lint: `npm run lint`
- Run production server after building: `npm run start`
- Gemini is optional; set `GEMINI_API_KEY` in `.env.local` to enable it. API routes retain local rule-based fallbacks.
