# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Uran: a parametric sewing-pattern studio with a 2D pattern canvas and a shared 3D garment engine.

Stack: Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind v4 · zod · three.js via
@react-three/fiber + drei · lucide-react. shadcn/ui is planned but not installed yet. Next 16 has breaking
changes: read `node_modules/next/dist/docs/` before using an unfamiliar Next API (see `AGENTS.md`).

## Commands

```bash
npm run dev         # http://localhost:3000 (/ = home, /studio = the app)
npm run lint        # eslint . (fails on any rule break below)
npm run typecheck   # tsc --noEmit
npm run build       # production build; run all of these before finishing
npm test            # Vitest: tests/{dress,deel,pattern,garment,drape,cloth,body,home}
npx vitest run tests/drape/drape.test.ts -t "jersey"   # one file / one test
npm run shots -- <label> [url]   # tee screenshots into shots/<label>/ (app must be running)
```

The engine has automated tests in `tests/drape`, `tests/garment` and `tests/cloth`. A canvas or landing-page change also needs a look in the browser (Playwright with `channel: "chrome"`; the bundled browser is not installed).

## How the app fits together

**Read `docs/handoff-3d.md` first for current validation and remaining defects.**

- **Pattern:** `src/lib/pattern/` drafts the flat pattern from `GarmentSpec`; `src/lib/dress/` remains the separate Aldrich engine.
- **Studio:** `StudioWorkspace` composes hooks under `studio/_features/`, the pattern canvas and garment viewer. UI is in `_components/`.
- **3D pipeline:** `designGarment` → `cutGarment` → `arrangePieces` → `sewOnMannequin` → `clothOf` → `settleGarment` → `refineDrape` (10 mm) → `drapedParts`.
  Tee, dress, skirt and trousers share the same solver. External seams weld; internal dart stitches retain the folded intake.
- **Stage 3:** `construction.ts` describes internal darts, signed folds and band stays; unequal seams match arc fractions.
  `/studio?construction=ruffle` demonstrates real front/back panels, four darts, flared sleeves, a stayed band and gathered strip.
  The header and Style panel link to it. It is a construction study, not a fit-validated or exportable pattern.
  `solveBandContact` alternates stay and body constraints; never lock body-contact vertices for the grain stretch limit.
  That experiment diverged beside the ruffle band. `hashTriangles` now rejects nonfinite or excessively large triangles promptly.
- **Deel (`/studio?garment=deel`):** `src/lib/deel/` drafts the base block from the 9th and 11th grade textbooks. Read
  `docs/drafting/deel.md` (the method in code) and `docs/drafting/deel-textbooks.md` (everything the books say) before changing it.
  `draftDeel(input)` (mm) → quarter block (A = 0,0, x to the sleeve, y down) plus named points, guides and checks;
  `deelInputSchema` holds the limits. `tests/garment/deel.test.ts` drapes the deel and takes ~90 s per run.
- **Mannequin:** `buildMannequin` and `clothFormOf` use the same fitted body surface for display and collision. A body's
  heads and hair (`drawnHeads`, `headHair`; four looks) are drawn only: cloth never meets them.
- **Server simulation:** `getDrapedGarment` → `DrapeWorkerPool` → `drapeWorker`; the browser receives finished and flat geometry.
  The separate-pieces view interpolates those shapes; it is not live sewing playback.
- **Live cloth (Simulate button):** the same solver in a browser worker, coarser: `useLiveCloth` → `LiveClothLink` → `liveClothWorker` →
  `LiveCloth`. Server and browser share `layOutGarment`, `sewingSteps` and `prepareFall`: change those, never one side only. `ClothHand`
  is the dragging hand. Stopping returns to the server's garment, which stays the one to judge.
- **Light:** `StudioLights` turns with the viewer; `DepthShading` adds shade in folds from depth, never on the cloth, and not on flat pieces or the map.
- **Hanging length:** `drapeTethers` removes the solver's false stretch; without it cloth stands off the body instead of folding.
- **Cloth on cloth:** `settleContact` (points on triangles, edges on edges, taking turns with the body) looks only at what `near` lists.
  Edges are held only once the cloth has been free of crossings (`startFirmContact`); earlier, they lock a tangle in place.
- **Tightness map:** `clothTightness` shows stretch across the grain only (round the body), never along it: see `docs/handoff-3d.md`.
- **Autosave**: the tee design (spec + fabric colours and pattern picked by hand) is kept in browser storage (`useDesignAutosave`, checked
  with `savedDesignSchema` on load); a `?model=`, `?fit=…` or `?prompt=` link wins over the saved design. Who the tee is for
  is kept apart (`useBodyProfile`); with nothing saved, the measurement dialog opens by itself.
- **Photo reading** (`docs/photo-to-3d.md`): `/api/analyse-tee-photo` (`src/lib/ai/`) asks a vision model for style choices
  only, never geometry: Claude with `ANTHROPIC_API_KEY`, else Gemini with `GEMINI_API_KEY` (`readWithGemini`, free tier, model
  `GEMINI_VISION_MODEL` or `gemini-3.5-flash-lite`, retries Google's 503s twice), else local Ollama. The deel reader takes Claude
  or Gemini. Lengths come from pixels in the browser (`src/lib/photo/`): MediaPipe pose, then the hem and sleeve end followed from
  the garment's colour, sent as body positions (`hemRung`/`hemShare`/`sleeveAt`) that the studio turns into cm on the wearer's
  figure. `npm run eval:render` + `npm run eval:photos` measure it (results in `evals/results/`). The home photo card now opens
  the deel only (`useDeelPhoto`); the tee/dress pixel scan and review are not reachable from home until it is wired back.
  In the studio (Describe → "From a photo", `usePhotoTryOn`) the first reading only dresses the model; the pattern stays held
  (`PatternHold`) until a picture of the finished drape and the photo go to `/api/check-tee-try-on` (`checkTryOn`) and the
  corrected reading comes back (D-42). The try-on is our sewn drape, never a generated image.
- **i18n**: Mongolian is the default. The locale is in the `locale` cookie (`setLocale` server action). Dictionaries
  live in `src/lib/i18n/{mn,en}/`, typed by `Dictionary` in `src/types/i18n.ts`. Server components use
  `getLocale`/`getDictionary`; client components use `useDictionary` under `DictionaryProvider`. Add every new UI
  string to both languages. `constants.ts` holds numbers only, no labels.
- **Landing page** (`(main)/(home)/`, "The Fold"): its own editorial palette, `.uran.light.atelier` in `src/app/atelier.css`
  (ivory/ink/gold/heritage red; `.night` for dark bands) plus a display serif and mono (`src/lib/fonts/atelierFonts.ts`).
  All its drawings come from `draftDeel` + `_features/deelShapes.ts`, never hand-drawn shapes; the measure demo calls the
  real engine. Keep this palette off the studio. Its hero is `ClothStory`: one screen where the cloth grid
  (`clothBase` from `clothQuarters(draftDeel)`, posed by `posePoint`) is held at the story's last beat (the finished
  deel, `storyState(1)`) and turns; the scroll-driven folding chapters were removed (owner, 2026-12-10). Presentation
  only: `displayDepth` is not a body or drape, and the copy says so. No WebGL → the old `FoldHero`. Its actions lead to `/deel`.
- **Deel generator** (`/deel`, atelier palette): photo → measurements → pattern → print. `/api/analyse-deel-photo`
  (`analyseDeelPhoto` → `readDeelWithClaude`, structured output, `ANTHROPIC_API_KEY`, model `ANTHROPIC_DEEL_MODEL` or
  `claude-opus-5-5`) reads design features only (`deelPhotoReadingSchema`); no key → `not_configured` and the user goes on
  without it. `buildDeelPattern` = `draftDeel` + fit (`fitDeelInput`) + allowances (`DEEL_PATTERN_SETTINGS`, ours, not the
  source's) → `deelPatternSheet` (pure SVG, 1 unit = 1 mm) → SVG download and print pages (1:1 sheet, A4 tiles). The photo also
  sets `deelDesignOf` (flare, band cuff, collar) and the browser samples its colours (`photoFabricColours`); `deelGarmentPieces`
  + `deelPieceLayout` show the whole pieces 1:1 in those colours (docs/drafting/deel.md §4b).
  One screen: upload + five measurements (height sizes the mannequin) left, tabs "3D" | "pattern" right. The 3D deel is
  `deelWornMesh` (src/lib/deel/fitting/): a parametric stand-in at the draft's widths on the studio mannequin, not a
  drape, its sleeves cut in one with the body (tubes from beside the neck, along the shoulder fold, down the arm). The studio
  shows it at once while its cloth drape runs (~90 s; the pool's stuck limit is 300 s), and the whole pieces (`deelPieceSheet`)
  beside the block. Arm capsules include the hand and fingers, so a long sleeve falls over the hand instead of through it.
  A home photo also runs the deel reader (`readDeelStyle` → `deelStyleOf` → `DeelStyle`: flare, fitted, band cuff, collar, sash,
  length, trim colour from the pixels), carried in the studio link (`deelStyleParams` / `readDeelStyleParams`): the first entries,
  the trim on collar and cuffs, and a sash (`sashRingMesh`) on both the preview and the drape. The drape has no band cuffs yet.
- **Theming** (studio, dress, deel): one pro-CAD palette: colour tokens are CSS variables on `.uran.light` (bright,
  default) / `.uran` alone (dark graphite) in `src/app/globals.css` (`--app`, `--surface`/`-2`/`-3`, `--ink`, logo-pink `--accent` (dark plum `--accent-ink` text on it, deeper rose `--accent-strong` for pink text),
  `--select`, `--ok`/`--warn`/`--bad`, `--piece-1..5`). Use them (e.g. `bg-accent`, `var(--ink)`) rather than raw
  colours. One UI font: Inter (`font-sans`, loaded in the root layout). Shared workspace shell (menu bar, tool
  buttons, window frames, panel sections, status bar) lives in `src/components/workspace/`; theme hook in
  `src/lib/theme/useTheme.ts`.
- The 3D canvas is client-only (`next/dynamic`, `ssr: false`). The React compiler lint rule forbids reading refs
  during render, so use callback-ref state instead.

## Tee 3D changes: no regressions (owner rule, 2026-12-07)

Any change to the drape, mannequin, fabrics or lighting must not undo an earlier agreed fix.
1. Every agreed visual fix gets an automated check in `tests/drape/scorecard.test.ts` when it lands (e.g. collar at the
   neck base, sleeves hang, no cloth through cloth, hem balance, cloth settles on the form). Never weaken a check to
   make a change pass; if a check must change, ask the owner.
2. Before reporting, run `npm run shots` (Playwright screenshots of the whole matrix: fabrics × form/body × views)
   for before and after, look at every image, and report what got worse as well as what got better.

## Dress Pattern Studio (`/dress`, woven dresses, in progress)

A second product next to the tee studio. **`docs/SPEC.md` is its source of truth**; if a request conflicts with
it, stop and ask. Drafting comes only from `docs/drafting/` (Aldrich): implement steps exactly as written, cite the
page in a comment (`// ALD p.16 step 2–3`), keep every `VERIFY` / `TODO(pattern-maker)` marker, never invent
drafting maths. Work milestone by milestone (SPEC §12). M0 done; M1 in progress: sleeveless waist-seam dress (both blocks, waist
shaping, p.30/circle/gathered skirts, allowances, validation). Decisions taken where the docs are silent are in
`docs/decisions.md` (D-n): add to it, never decide silently. Every plan (remaining M1, M2–M7, CLO-derived UI
ideas, proposed 3D phases) is kept in `docs/roadmap.md`; update it as items land. **Start of a new session: read `docs/handoff.md`
first when it exists** (next: the set-in sleeve); delete it once that is done.

- Engine: `src/lib/dress/` (pure, deterministic, no React, **mm**; cm only at the UI boundary). Types in
  `src/types/dress.ts`. AI may only ever produce a spec, never geometry.
- Tests: `npm test` (Vitest + fast-check, `tests/dress/`). Engine changes need tests for the SPEC §8 invariants;
  run `npm test` with lint/typecheck/build before finishing.
- Knit/3D rules above apply to the tee studio only; the dress engine refuses knits (SPEC §2.3). Dress 3D is a
  display-only fit preview (SPEC §4.9, milestone M2b, after M2); it never changes pattern geometry.

## The team's rules (enforced, not optional)

1. **1 file = 1 job**: each file exports exactly one runtime thing (component, hook, function, server
   action, const, class). Context / provider / hook are separate files. One server action per
   `"use server"` file. No barrel `index.ts`; import the exact file. Lint: `local/one-logic-per-file`
   (`eslint/one-logic-per-file.mjs`) + `react/no-multi-comp`. Details: `.claude/rules/one-file-one-job.md`.
2. **Max 150 lines per file**: `.claude/hooks/max-lines.mjs` blocks bigger writes; ESLint `max-lines`.
3. **Every page owns its folder**: `page.tsx` + `_components/` (UI used only by that page) +
   `_features/` (business logic & hooks for that page, no JSX). Folders only when needed. Shared UI
   (2+ pages) → `src/components/<area>/`; shared logic and DB queries → `src/lib/<domain>/`.
   Never put `_components`/`_features` directly in a route group. Details: `.claude/rules/page-structure.md`.
4. **No hard-coded data**: real data comes from the DB/API. Only page copy and settings in
   `src/lib/constants.ts` are fixed.
5. Never read or print `.env*` files (a deny rule exists); `.env.example` lists the key names.

## Coding rules

| Rule                               | Bad                               | Good                                             |
| ---------------------------------- | --------------------------------- | ------------------------------------------------ |
| No `any`                           | `(data: any)`                     | `(data: Post)`                                   |
| Names say what it is               | `d`, `flag`, `handle()`           | `posts`, `isLoading`, `savePost()`               |
| Return early                       | 3 nested `if`                     | `if (!user) return;` then the main code          |
| Small files                        | one 600-line page                 | one component per file, under 150 lines (rule 2) |
| Check input on the server          | trust `req.body`                  | check it with `zod` first                        |
| Catch errors from outside services | app crashes when Pinecone is slow | `try/catch`, friendly message to the user        |
| Never show raw errors              | "PostgresError: relation..."      | "Could not save. Try again."                     |
| No leftover logs                   | `console.log(user)` in a commit   | delete it before commit                          |

Checking input on the server:

```ts
const Body = z.object({ text: z.string().min(1).max(2000) });

const parsed = Body.safeParse(await req.json());
if (!parsed.success)
  return Response.json({ error: "Text is empty or too long." }, { status: 400 });
```

## Folder structure

```
src/
  app/(main)/                 route group: only layout.tsx + page folders
    (home)/                   home page (URL stays /)
      page.tsx                data + auth, renders _components
      _components/<Name>.tsx  UI used only by this page, one component per file
      _features/<name>.ts     logic & hooks of this page, one function/hook per file
    <page>/                   same layout for every page
  components/<area>/<Name>.tsx   shared UI used by 2+ pages
  components/ui/              shadcn (generated, exempt)
  lib/<domain>/<fnName>.ts    shared logic, DB queries, external services
  lib/constants.ts            settings values only
  types/<domain>.ts           shared types only
```

Building or converting a page: use the `page-structure` skill.
