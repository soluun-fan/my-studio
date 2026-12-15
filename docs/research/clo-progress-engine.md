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
- **P2 photo colours** (60b68c2, 2026-12-15). Main colour and a print's ground / figure were already measured
  (`photoColours`, `garmentColours`); added `photoPalette` (pure, in `src/lib/photo/`): over the whole garment box it drops the
  background (the photo's corner colours) and bare skin (Kovač daylight rule), groups the rest into cloths (`colourClusters`,
  shading of one colour stays one cloth: `isDistinctColour`), and decides **printed** (8+ patches of the two cloths,
  `patchCount`) or a **second colour** with where it sits (`accentPlace`: neck, sleeves, waist, body). A second colour must
  cover 1.5 % at the neck, 3 % at the waist, 8 % on the sleeves or the body: deep fold shadows on the cream renders in
  `public/models` cover ~5 % and were first taken for dark sleeves (fixed; two renders are now a test fixture).
  `readingToLook`: the pixels settle plain / printed when the AI is not sure ("meander" for an unnamed print); a plain
  garment's second colour goes into `PhotoLook.accent` and the studio link (`accent`, `accentAt`). `accentPieces(at, pieces)`
  names the pieces that take it (neckband / topBand, sleeve, waistband / sash). Tests: `tests/photo/photoPalette.test.ts`,
  `tests/pattern/photoLook.test.ts`. Not checked in the browser end to end: no photo reader runs in this clone (no Ollama,
  no keys), and the flow stops at the read before colours.

## Next

F1 fabric library → F8 fabric looks → F6 custom fabrics → L1–L9 garments and
parts → B14 flatten engine → I3 exports → I5 marker → H1 strain / stress maps → D3 layers → D12 outfits → J1–J5 physics.

## For lane 1 to mount

(new components lane 1 should place in its windows, with where they belong)

- P3 (photo → garment): `PhotoLook.accent` (from `readLookParams`) is not applied yet. Give the pieces
  `accentPieces(look.accent.at, pieceIdsOfTheDraft)` the accent colour (today colours are per fabric, `usePieceFabrics`
  `colours`, so it needs a per-piece colour or a second fabric entry), and show it in the photo review.

## Shared types changed

(any change to GarmentSpec, DrapeRequest, MannequinSettings or other shared types, so lane 1 knows)

- 2026-12-15 (P2): `PhotoColours` gained `isPrinted` and `accent`; `PhotoLook` gained optional `accent: PhotoAccent`
  (`{ hex, at: AccentPlace }`). `readLookParams` (lane 1's file) reads the new `accent` / `accentAt` link params.

## Sources needed

(garments whose drafting pages are not yet written up in docs/drafting/; the owner will provide them)
