# CLAUDE.md

> **Current work (branch `clo-workflow`): the CLO studio plan, two sessions in two lanes.** Before anything else read
> `START-HERE.md` (rules, checks and each lane's prompt), then `docs/research/clo-master-plan.md` (the checklist and the lanes)
> and your lane's log: `docs/research/clo-progress.md` (lane 1, studio) or `docs/research/clo-progress-engine.md` (lane 2,
> engine). "Continue lane 1/2" means: build the next unticked item of that lane.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## The goal (owner, 2026-12-18)

**Uran produces a sewing pattern that can be cut and sewn.** Everything in the studio must serve that. Before adding or
keeping any menu item, toolbar button, tab or panel section, classify it:

| Class | What belongs | Rule |
| --- | --- | --- |
| **Core** | Makes, edits or exports the pattern: drafting, 2D tools, size, style, seam allowance, marker, SVG/DXF/PDF export, project files, photo/describe input, sewing steps, fabric needed | Keep and polish |
| **Fit check** | Shows whether the pattern fits before cutting: simulate, sewing, avatar and its size, tape measure, ease table, fit map, basic fabrics and their physics (Property Editor) | Keep, lean |
| **Look and trims** (owner, 2026-12-22) | Fabric colour and prints (stripes, checks, Mongolian хээ), print placement and matching on the pattern, motifs (appliqué, embroidery marks), ornaments and accessories (binding, knot buttons and loops, ribbons, bows, belts, ties, zips, pockets) | Build: each shown on the pattern where it is cut or placed |
| **Cut** | Poses, rendered pictures/video, 3D file export (GLB/OBJ), colourways, 3D pen, demos, duplicate controls | Do not build; remove if found |

Owner, 2026-12-22: "i never said those were not to be built". Prints, colour, ornaments and trims were listed as Cut on 2026-12-18
without the owner's say; they are wanted, and moved to "Look and trims". Never remove them as Cut.

Test for anything new: *does it change, check or export the pattern a person will cut, or how the made garment looks?* If not, it is Cut. One control per
job: a second control doing the same job is Cut, except a command offered both as a toolbar button and by its shortcut.
The studio has no text menus (owner, 2026-12-18) and one mode (D-102): every control sits in the step's one panel
(its «Нарийвчилсан» for the rarer ones), on the 3D view («Оёж үзэх») or on the pattern view («Эсгүүр засах»). The cut on 2026-12-18 kept the engine code that only rendering or
saved projects still read (arm poses in the drape, colourway and fabric-look state in the project file, `lib/flatten`,
the `construction` request field), so old projects still open.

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
npm test            # Vitest (dress engine, tee drape)
npm run shots -- <label> [url]   # tee screenshots into shots/<label>/ (app must be running)
```

The engine has automated tests in `tests/drape`, `tests/garment` and `tests/cloth`. A canvas change also needs browser screenshots.

## How the app fits together

**Read `docs/handoff-3d.md` first for current validation and remaining defects.**

- **Pattern:** `src/lib/pattern/` drafts the flat pattern from `GarmentSpec`; `src/lib/dress/` remains the separate Aldrich engine.
  Outline corners dragged in 2D (Edit, Z) are `spec.pointMoves`, offsets applied after drafting (`editedPattern`), so 2D and 3D share them.
- **Studio:** `StudioWorkspace` composes hooks under `studio/_features/`, the pattern canvas and garment viewer. UI is in `_components/`.
  One mode (D-102, owner 2026-12-23: the guided look, Pro mode's functions). Five steps (D-103, owner 2026-12-24): Загвар → Хэмжээ
  → Эсгүүр → Оёж үзэх → Хэвлэх (`STUDIO_STEPS`, `useStudioStep`), each opening on its own view (`stepViewOf`: Эсгүүр and Хэвлэх the
  pattern, the rest 3D; the 3D / Эсгүүр / Хоёулаа switch still changes it), kept in `?step=` and in this browser (an old `fabric`
  opens Style, `readStepParam`). One panel each (`StepPanel`, opened at its top on every step change), Back and the step's one pink
  button at its foot (`steps.primary`: «Эсгүүр гаргах» on Size, «Оёж үзэх» on Эсгүүр, «Эсгүүр хэвлэх» in Print's panel). Under
  each step a closed «Нарийвчилсан» (`StepAdvanced`). Style: fit, details and the fabric type; ▸ garments worn with it,
  belts/ties/zips, physics in plain words, a fabric per piece, free mode (`StyleAdvanced` + `FabricSections`). Size ▸ tape, ease
  table, inches, ready figures, avatar (`SizeAdvanced`). Эсгүүр: pattern checks and fabric needed (`PatternStepBody`); ▸ marker,
  selected piece, pieces, seams (`PatternAdvanced`). Оёж үзэх: sews when «Оёдлыг эхлэх» is pressed (D-108) and stops on leaving (`useStopSewOnLeave`), the
  fit map only here, colour and print, piece colours, print layout, sewing order (`SewStepBody`).
  Хэвлэх: print/SVG/DXF only, no 2D tools (`isReadOnly`); ▸ project
  file and recent projects (`PrintAdvanced`). A size or fabric change that redrafts a pattern with hand edits asks first
  (`useRedraftGuard`, `RedraftWarning`). «Хувцас солих»
  shows garment cards in the panel (`GarmentPicker`). Top bar: 3D / Эсгүүр / Хоёулаа (Both from lg up). No Describe tab (a
  `?prompt=` link still opens its garment). New controls go into a step or its «Нарийвчилсан», drawn in the steps' style.
- **3D pipeline:** `designGarment` → `cutGarment` → `arrangePieces` → `sewOnMannequin` → `clothOf` → `settleGarment` → `refineDrape` (10 mm) → `drapedParts`.
  Tee, dress, skirt, trousers, casual jacket (D-60) and deel share the same solver (the deel only in `DEEL_DRAPE_FABRICS`). External seams weld; internal dart stitches retain the folded intake.
- **Stage 3:** `construction.ts` describes internal darts, signed folds and band stays; unequal seams match arc fractions.
  `/studio?construction=ruffle` demonstrates real front/back panels, four darts, flared sleeves, a stayed band and gathered strip.
  Only the home page links to it (no studio menu). It is a construction study, not a fit-validated or exportable pattern.
  `solveBandContact` alternates stay and body constraints; never lock body-contact vertices for the grain stretch limit.
  That experiment diverged beside the ruffle band. `hashTriangles` now rejects nonfinite or excessively large triangles promptly.
- **Generated parts** (D-59): `spec.addedParts` (`src/types/addedPart.ts`) makes pieces we have no draft for (ruffle, tier, peplum,
  flounce, cape collar, bell cuff, band, patch) from a few numbers, cut to the edited edges (`withPartPieces`), sewn on in 3D
  and given sewing steps. Edges a garment offers: `partEdgesOf` (none on a jacket or deel yet). How far each may go: `ADDED_PART_LIMITS.on`,
  set by drape tests (`tests/parts/partLimitsDrape`): raise one only with that test green. A photo reader names parts in words only.
  **Shaping**: the Parts tray on Style, tap a part on the 3D garment and pull it (`useShapeStudio`); the photo card lists the parts it found.
  **Clay** (D-69): press the finished 3D garment and drag: down for longer, out for wider (the nearest girth, the hem, a sleeve end);
  `useClayDrag` → `clayControlAt`/`clayRange`/`withClay`, the cloth previewed by `clayPreview`, one undo step and one drape on letting go.
- **Mannequin:** `buildMannequin` and `clothFormOf` use the same fitted body surface for display and collision. A body's
  head is drawn only, as a gloss-black showroom egg (`MANNEQUIN_GLOSS`; the face and hair in `drawnHeads`/`headHair` are no
  longer shown): cloth never meets it. The Avatar tab has no look or pose choice (owner, 2026-12-18); a saved pose still drapes
  and Reset puts it back to standing. The avatar has its own
  size and cm detail measurements (`MannequinSettings.girths`/`details`, `measureDetails`, Avatar tab, D-42), apart from the
  garment's Size tab. A new woman starts as a shop display mannequin (`DISPLAY_FIGURES`: 177 cm, 84/62/89, matte white
  "shop" look, egg head, square steel stand from `standOf`, join lines from `mannequinSeams`). `evenBustShading` evens only
  the drawn normals at the bust (the padded chest squeezes the model's nipple into a knot that shades as a point); the
  surface cloth meets is unchanged. Never smooth the chest in `softenChest` for looks: it broke five drape checks.
- **Server simulation:** `getDrapedGarment` → `DrapeWorkerPool` → `drapeWorker`; the browser receives finished and flat geometry.
  There is no separate-pieces view. Finished drapes: memory → disk (`storedDrapes`, `DRAPE_DISK_CACHE_DIR`) → drape; a new server warms up
  a fresh visit's garments ahead of visitors (`warmDrapes` from `src/instrumentation.ts`). See `docs/handoff-3d.md`.
- **Live cloth (Simulate button):** the same solver in a browser worker, coarser: `useLiveCloth` → `LiveClothLink` → `liveClothWorker` →
  `LiveCloth`. Server and browser share `layOutGarment`, `sewingSteps` and `prepareFall`: change those, never one side only. The
  start button is only on step 4: the step «Оёж үзэх» waits for «Оёдлыг эхлэх» (`LiveSewControls`, D-108; stop, next step and sound while sewing; «Fine drape» in free mode; Space still starts and stops it anywhere). On Size and «Оёж үзэх» a change is worked out out of sight (D-111: `auto.isQuiet`, the worker's `isQuick`, `ClothOnScreen`): the garment on screen and the camera stay until the new one is still; a press before sewing can start waits on the button (`useSewPress`), Stop mid-sewing brings back the garment last at rest; tape and ease are under Size ▸ «Нарийвчилсан» (owner, 2026-12-18: no move/pin hand, tack, Display or full-screen; saved tacks still drape). Stopping returns to the server's garment, which stays the one to judge.
- **Light:** `StudioLights` turns with the viewer; `DepthShading` adds shade in folds from depth, never on the cloth, and not on flat pieces or the map.
- **Hanging length:** `drapeTethers` removes the solver's false stretch; without it cloth stands off the body instead of folding.
- **Cloth on cloth:** `settleContact` (points on triangles, edges on edges, taking turns with the body) looks only at what `near` lists.
  Edges are held only once the cloth has been free of crossings (`startFirmContact`); earlier, they lock a tangle in place.
- **Tightness map:** `clothTightness` shows stretch across the grain only (round the body), never along it: see `docs/handoff-3d.md`.
- **Autosave**: the tee design (spec + fabric colours and pattern picked by hand) is kept in browser storage (`useDesignAutosave`, checked
  with `savedDesignSchema` on load); a `?model=`, `?fit=…` or `?prompt=` link wins over the saved design. Who the garment is for
  is kept apart (`useBodyProfile`); the measurement dialog opens by itself on the Size step of a design not yet answered (finished or
  skipped), the last answers chosen, kept per design (`useDesignRun`, D-104), never read from the wearer saved. It asks the garment's own measurements
  (`KIND_MEASURE_QUESTIONS`, D-105; the хантааз's optional shoulder width, `Measurements.shoulder`, D-106). The fabric choices (fabric,
  Property Editor tuning, fabric per piece, their colours) are kept apart too (`useFabricsAutosave`, `savedFabricsSchema`); the
  avatar with its arm pose in `useMannequinSettings`.
- **Undo and project file** (CLO plan A1–A2): `useStudioHistory` keeps one undo history over `StudioSnapshot` (everything
  the user edits; one step per pointer press or key burst, `currentGesture`). New editable state goes into `StudioSnapshot`, its
  restore, and `projectFileSchema`/`projectFileOf`/`snapshotOfProject` (raise `PROJECT_FILE.version` if the file's shape changes).
- **Commands and shortcuts** (A3): the top bar has no text menus (owner, 2026-12-18). File is under Print ▸
  «Нарийвчилсан» (`ProjectActions`), the 2D tools in «Эсгүүр засах» (`Pattern2DToolbar`, with grid and snap; a tool's single-key
  shortcut opens it), inches under Size and free mode under Fabric, the shortcut sheet (?) in the top bar. `STUDIO_MENUS`
  stays as the command catalogue (ids in `types/studioCommands.ts`, labels in `menuText.ts`): it holds the shortcuts and the
  shortcut sheet. A window offers a command with `useRegisterCommands` (see `useGarmentCommands`, `usePatternCommands`,
  `useWorkspaceCommands`); a control can run one with `useCommandStore().run(id)`. Commands still to be built are in
  `PLANNED_COMMANDS` (left out of the sheet, `shownStudioMenus`). Single-key shortcuts run only through the catalogue
  (`useMenuShortcuts`): a new tool adds its id, entry and labels, registers itself, **and gets a button in a panel**.
- **Photo reading** (`docs/photo-to-3d.md`): `/api/analyse-tee-photo` (`src/lib/ai/`) asks the first reader that answers (Claude →
  Gemini free tier → Groq free plan → local Ollama, each only with its key; `readerChain`, each ask cut into chunks of ≤ 10 fields, `askChunks`/`readChunks`, D-88) for style choices only, never geometry. Colours, plain or printed and a second colour with where it sits
  (`photoColours`, `photoPalette`) and lengths come from pixels in the browser
  (`src/lib/photo/`): MediaPipe pose, then the hem and sleeve end followed from the garment's colour, sent as body positions
  (`hemRung`/`hemShare`/`sleeveAt`) that the studio turns into cm on the wearer's figure. `npm run eval:render` +
  `npm run eval:photos` measure it (results in `evals/results/`).
- **Admin dashboard, visits and onboarding** (`/admin`, admins only, `requireAdmin`): members' activity is written by `src/lib/activity/`
  (`events`, `generations`). Everybody's way from a visit to a pattern, signed in or not, is written by `/api/journey` and the photo route
  (`JOURNEY_EVENTS`): a chosen photo is a run (`startPhotoRun`), finished in the studio by `usePhotoStep`; `dedupe_key` stops double
  counting, and people are hashes and random ids there, never names. Visitors answer two questions once, before signing in; the answers reach the account on sign-in (D-100, `src/lib/onboarding/`). Tables
  are in `schemaSql.ts`, reports in `src/lib/analytics/`. Recording must never throw or hold up what the person is doing.
- **i18n**: Mongolian is the default. The locale is in the `locale` cookie (`setLocale` server action). Dictionaries
  live in `src/lib/i18n/{mn,en}/`, typed by `Dictionary` in `src/types/i18n.ts`. Server components use
  `getLocale`/`getDictionary`; client components use `useDictionary` under `DictionaryProvider`. Add every new UI
  string to both languages. `constants.ts` holds numbers only, no labels.
- **Fabric properties** (Fabric ▸ «Нарийвчилсан», D-102; CLO's Property Editor, in plain words): the fabric's physical properties
  (`FabricTuning` over its preset, `tunedFabric`, limits in `FABRIC_TUNING_RANGES`) go to the server drape (`DrapeRequest.tuning`,
  checked by `drapeRequestSchema`) and the live cloth alike. Edits belong to the preset they were made on (`useFabricTuning`).
  A piece can be cut from another fabric (`pieceFabrics`, CLO's fabric per pattern piece): `pieceFabricSlots` gives each particle
  a fabric (`DrapeMesh.fabrics`/`cloth`, read through `fabricAt`); with one fabric the solver is unchanged to the bit.
  Not offered (owner, 2026-12-18): a fabric colour picker and a piece's simulation properties (shrinkage, pressure,
  elastic, glue, freeze/deactivate/solidify, layer). Those saved in a design or project still drape. Layers (owner, 2026-12-23,
  D-83): Style ▸ «Нарийвчилсан» ▸ «Хамт өмсөх» adds, orders, colours and takes off garments worn with the edited one; the 3D
  Underneath picker puts trousers or a skirt into that same list; `?layers=jacket` opens a linked garment with layers.
  Space simulates (`useShortcuts`).
- **Theming**: one pro-CAD palette for every page: colour tokens are CSS variables on `.uran.light` (bright) /
  `.uran` alone (dark graphite, the default since 2026-12-14; the choice is kept in browser storage, `useTheme`) in `src/app/globals.css` (`--app`, `--surface`/`-2`/`-3`, `--ink`, logo-pink `--accent` (dark plum `--accent-ink` text on it, deeper rose `--accent-strong` for pink text),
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
   Exception (owner, 2026-12-16): a change that leaves every existing drape bit-identical needs only the tests. Prove it with
   `tests/drape/fingerprint.test.ts` (opt-in, `DRAPE_FINGERPRINT=<file>`) before and after; identical files = no shots.
3. Run heavy jobs (the full suite, `npm run shots`, the fingerprint) through `scripts/heavy.sh <command>`: one at a time on
   this machine, every session and clone, so drapes don't time out.

## Dress Pattern Studio (`/dress`, woven dresses, in progress)

A second product next to the tee studio. **`docs/SPEC.md` is its source of truth**; if a request conflicts with
it, stop and ask. Drafting comes only from `docs/drafting/` (Aldrich): implement steps exactly as written, cite the
page in a comment (`// ALD p.16 step 2–3`), keep every `VERIFY` / `TODO(pattern-maker)` marker, never invent
drafting maths. Work milestone by milestone (SPEC §12). M0 done; M1 in progress: sleeveless waist-seam dress (both blocks, waist
shaping, p.30/circle/gathered skirts, allowances, validation). Decisions taken where the docs are silent are in
`docs/decisions.md` (D-n): add to it, never decide silently. Every plan (remaining M1, M2–M7, CLO-derived UI
ideas, proposed 3D phases) is kept in `docs/roadmap.md`; update it as items land. **Start of a new session: read `docs/handoff.md`
first** (next: the set-in sleeve); delete it once that is done.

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
