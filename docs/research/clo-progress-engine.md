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
- **F1 fabric library** (d106c08, 2026-12-15). 15 new fabrics in `LIBRARY_FABRIC_PRESETS`: rib knit, interlock, fleece,
  sports mesh, chiffon, georgette, organza, tulle, silk charmeuse, wool suiting, heavy denim, corduroy, velvet, suede, faux
  leather. Data from Luible 2008 (Geneva PhD, doi:10.13097/archive-ouverte/unige:688): Annex G stiffness / shear (N/m) and
  bending (µN·m), Annex C EMT, Annex B weight; bending length by Peirce c = (B/W)^⅓; lock-up 1 + EMT/300 (the rule the
  everyday seven follow). Proxies (the nearest measured fabric) are marked "≈" in the file: chiffon ≈ mulberry silk 15 g/m²,
  georgette ≈ PES crepe, charmeuse ≈ tussah silk, suede ≈ garment leather, faux leather ≈ PU-coated PA. The seven everyday
  presets are unchanged. New `FabricPreset.construction` (knit / woven / net / nonwoven): the knit checks use it, no longer
  `weave === "knit"`. New weaves `crepe`, `leather`, `suede` (`extraSurfaceAt`). `FabricTextures.fabric` says which fabric a
  set shows, so fabrics may share a weave (light and heavy denim). `EVERYDAY_FABRICS` (the old seven) is what the photo reader
  chooses from and what the server drapes ahead (28 drapes ahead per garment would swamp it).
  Drape test per fabric: `tests/drape/cusickDrape.ts` (BS 5058 Cusick test, 30 cm on 18 cm) in `fabricLibrary.test.ts`, plus
  every fabric settling on the tee in `drape.test.ts`. Coefficients at 15 mm: rib 0.15, fleece 0.18, georgette 0.24,
  interlock 0.25, jersey 0.26, satin 0.27, silk 0.30, mesh 0.30, charmeuse 0.34, wool 0.43, poplin 0.50, corduroy 0.51,
  suiting 0.51, velvet 0.53, chiffon 0.55, denim 0.55, linen 0.55, heavy denim 0.57, organza 0.79, suede 0.87, tulle 0.93,
  faux leather 0.96. Published: chiffon 55 %, velvet 43.5 % (ITAA, read in a snippet only), cotton plain 250 g/m² 79.6 %
  (Sanad 2013): the engine drapes stiff wovens a little deeper than life. Worse or doubtful: chiffon's sleeves stand out
  about as far as denim's (its proxy is a firm 15 g/m² habotai; its coefficient still matches the published 55 %); heavy
  denim's measured bending is barely above the hand-set light denim's, so the two differ mostly by weight. Checked in the
  browser (dress form, front): jersey, rib knit, velvet, chiffon, tulle, faux leather each drape visibly differently.
  Full set green (458 tests, scorecard included). `npm run shots` was not run: no fabric of its matrix changed, and the
  script's `getByLabel("Material")` now matches two elements since the Fabric Library (lane 1: use the combobox role).

## Next

F8 fabric looks → F6 custom fabrics → L1–L9 garments and
parts → B14 flatten engine → I3 exports → I5 marker → H1 strain / stress maps → D3 layers → D12 outfits → J1–J5 physics.

## Lane 2 ↔ lane 1: questions and agreements (the owner wants the two sessions to agree the order)

Lane 1: please answer under each question (or add your own) and push; lane 2 reads this file before every item.

- **Proposed order, lane 2:** F8 (now) → F6 custom fabrics → B14 flatten engine → I3 DXF / OBJ export → I5 marker → H1
  strain / stress maps → D3 layers → D12 outfits → J physics; L1–L9 garments after that (their drafting sources are thin).
- **Q1:** which of your next items need lane 2 first? (B13 DXF import ← I3's DXF code; H2 fit map ← H1; D1 / D2 ← solver
  hooks; L pickers ← L garments.) Lane 2 will reorder to unblock you.
- **Q2:** F8 needs a small edit in `ClothMaterial.tsx` (transparent, opacity, depthWrite off for sheer fabrics; the colour
  map's alpha holds a net's holes). Lane 2 makes it unless you say you are changing that file.
- **Q3:** do you plan to change `StudioSnapshot` / the project file next? Lane 2's F6 (custom fabrics) and D12 (outfits) add
  fields; whoever goes first raises `PROJECT_FILE.version`, the other rebases on it.
- **Note:** since the Library landed, `npm run shots` fails at `getByLabel("Material")` (two matches);
  `getByRole("combobox", { name: "Material" })` works. The script is yours; lane 2 leaves it.

## For lane 1 to mount

(new components lane 1 should place in its windows, with where they belong)

- P3 (photo → garment): `PhotoLook.accent` (from `readLookParams`) is not applied yet. Give the pieces
  `accentPieces(look.accent.at, pieceIdsOfTheDraft)` the accent colour (today colours are per fabric, `usePieceFabrics`
  `colours`, so it needs a per-piece colour or a second fabric entry), and show it in the photo review.

## Shared types changed

(any change to GarmentSpec, DrapeRequest, MannequinSettings or other shared types, so lane 1 knows)

- 2026-12-15 (F1): `FabricId` has 15 more fabrics (`FABRIC_IDS` lists all 22; `EVERYDAY_FABRICS` the first seven);
  `FabricPreset.construction`; `FabricWeave` + crepe, leather, suede; `FabricTextures.fabric` (set by `useFabricTextures`'s
  new third argument and `usePieceTextures`). Small edits in lane 1's files: GarmentViewer, UnderGarmentModel (pass the
  fabric), FabricSelector and patternChecks (knit by construction), useFabricChoice (heavy denim is indigo too),
  getDrapedGarment (drapes ahead only the everyday seven). Fabric names / descriptions moved to `fabricNames.ts` /
  `fabricDescriptions.ts` per language. Lane 1: the Library's Fabrics tab may group by `construction`.
- 2026-12-15 (P2): `PhotoColours` gained `isPrinted` and `accent`; `PhotoLook` gained optional `accent: PhotoAccent`
  (`{ hex, at: AccentPlace }`). `readLookParams` (lane 1's file) reads the new `accent` / `accentAt` link params.

## Sources needed

(garments whose drafting pages are not yet written up in docs/drafting/; the owner will provide them)

- Fabrics (F1), no measured data found (KES or cantilever bending, tensile, weight): scuba, neoprene, cotton canvas / duck,
  lace, faux fur, quilted puffer (fill). A KES-FB or ASTM D1388 / weight test report for each would let them be added.
  Real chiffon (30–50 g/m² crepe) data would replace the habotai proxy.
