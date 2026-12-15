# CLO studio plan: lane 2 (engine) progress log

Lane 2 of `clo-master-plan.md` ("Two sessions at once: lanes"). Newest last. Update after every item.

## Landed

- **P1 free photo reader** (2a28a13, 2026-12-15). `photoReaders` lists the readers with a key, in order Claude → Gemini
  (`readWithGemini`, ported, default `gemini-3.5-flash-lite`) → Groq (`readWithGroq`, JSON mode, default `qwen/qwen3.8-27b`,
  Groq's only general vision model, in preview) → local Ollama, always last. `readWithFallback` checks each answer with
  `teePhotoReadingSchema`; a failure, a limit or a rejected answer passes the photo on; if all fail it reports busy over
  unreadable over bad image over not configured. Hosted readers give up after `AI_SETTINGS.hostedTimeoutMs` (40 s).
  Free limits checked 2026-12-15: Gemini 3.5 Flash-Lite is free with image input (Google lists per-project limits only in AI
  Studio); Groq lists 10 RPM / 100 RPD for qwen3.8-27b on its Developer plan, free-plan numbers not published in text.
  Keys added to `.env.example`: `GEMINI_API_KEY`, `GEMINI_VISION_MODEL`, `GROQ_API_KEY`, `GROQ_VISION_MODEL`.
  Tests: `tests/ai/photoReaders.test.ts` (order, fallback, schema rejection, cancel). Not tried against the live services
  (no keys in this clone); with no key set the route behaves as before (Ollama only).

## Next

P2 photo colours → F1 fabric library → F8 fabric looks → F6 custom fabrics → L1–L9 garments and
parts → B14 flatten engine → I3 exports → I5 marker → H1 strain / stress maps → D3 layers → D12 outfits → J1–J5 physics.

## For lane 1 to mount

(new components lane 1 should place in its windows, with where they belong)

## Shared types changed

(any change to GarmentSpec, DrapeRequest, MannequinSettings or other shared types, so lane 1 knows)

## Sources needed

(garments whose drafting pages are not yet written up in docs/drafting/; the owner will provide them)
