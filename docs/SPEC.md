# Dress Pattern Studio — Product & Technical Spec (v1)

Status: draft for build · Owner: Amarsaikhan J · Last updated: 2026-12-02
Items marked **[DECIDE]** are open decisions. Claude Code must ask before assuming them.

> **Repo adaptation (decided 2026-12-02):** this spec is built inside the existing `team-project` Next app,
> next to the Uran knit-tee studio (`/studio`, which stays). It is a single npm app, not a pnpm monorepo:
> `packages/engine` → `src/lib/dress/` (pure, no React), `packages/schema` → `src/lib/dress/schema/` +
> `src/types/dress.ts`. Tests use Vitest (`npm test`). The dress studio lives at `/dress`. The team rules in
> `CLAUDE.md` (1 file = 1 job, 150 lines) apply to all of it.

---

## 1. Product summary

Upload a dress photo and get a **made-to-measure, sewable pattern** in seconds. It comes with a technical drawing, a true-scale printable PDF, a fabric estimate and step-by-step sewing instructions. Users can then customise the design, adjust fit, or (Pro) edit the pattern geometry directly, and the pattern stays valid throughout.

### 1.1 Principles
1. **Accuracy first.** A correct pattern for fewer designs beats an approximate pattern for every design.
2. **AI interprets, the engine drafts.** AI reads the photo or instruction into a structured spec. The deterministic engine builds the geometry.
3. **Be honest about uncertainty.** Every detected feature shows a confidence level. Guesses are marked. Unsupported designs are refused with an explanation.
4. **One project, many views.** Flat drawing, pattern, layout, PDF and sewing steps all come from one source of truth.
5. **Simple by default, powerful on demand.** A beginner sees chips and sliders. A pattern-maker toggles Pro mode and sees construction lines, points and formulas.
6. **Mongolian first.** Mongolian UI, terminology and measurement guides. English second.

### 1.2 Users (v1)
- **Primary [DECIDE]:** independent dressmakers and small ateliers making made-to-measure dresses for clients. *(Recommended: they pay, judge fit expertly and give feedback.)*
- **Secondary:** confident home sewers.
- Not in v1: industrial factories (grading, DXF, markers) or 3D fashion designers.

---

## 2. Scope

### 2.1 In scope for v1
- Garment family: **dresses in woven fabric**, built from modules (bodice + sleeve + skirt).
- Entry points: **photo**, **template gallery**, **blank block**. All produce the same project.
- AI photo → `DesignSpec` with per-feature confidence.
- Measurement profiles (self and clients), with illustrated Mongolian guides and plausibility checks.
- Drafting engine: blocks + modules + seam allowance + notches + grainlines + labels.
- Validation suite (seam lengths, notches, closed outlines, dart legs, sleeve-cap ease).
- Views: **technical flat** (front and back, from the spec), **pattern pieces**, **cutting layout estimate**.
- Editing: design edits, chat edits, Pro geometry edits with overrides.
- Export: tiled A4/Letter PDF with test square, A0 single-sheet PDF, SVG.
- Sewing steps generated from the seam graph.
- Auth, projects, clients, revision history.
- **3D fit preview** (added 2026-12-02, owner decision): the finished pattern shown on a measurement-driven body; see §4.9 and milestone M2b.

### 2.2 Out of scope for v1 (do not build)
Real cloth simulation / drape physics (3D Phase B: research after physical sign-off, see §4.9) · grading / size runs · DXF-AAMA/ASTM · real nesting optimisation · paper-pattern digitising · projector mode · real-time collaboration · knit/stretch blocks · traditional deel *(see [DECIDE] §13)* · menswear · e-commerce.

### 2.3 Unsupported designs (engine must refuse)
`draped`, `bias_cut_body`, `asymmetric`, `corsetry_boning`, `heavy_ruching`, `knit_stretch`, `multi_tier_complex` (more than 2 tiers), `unclear_photo`.
The UI shows: "We can't draft this reliably yet," gives the reason, and offers to start from the closest supported design.

---

## 3. Core user flow

```
[New project]
   ├─ Upload photo ──► [Analysing] ──► [Review design] ─┐
   ├─ Pick template ───────────────────────────────────┤
   └─ Start from block ────────────────────────────────┤
                                                       ▼
                                          [Choose / enter measurements]
                                                       ▼
                               [Studio: Flat | Pattern | Layout]  ◄── edits (chips, sliders, chat, Pro)
                                                       ▼
                                   [Output: Print · Cut · Sew]
```

The happy path from photo to printable pattern should take **under 2 minutes** with a saved measurement profile.

---

## 4. UI / UX — screens

Layout targets: desktop first for Studio (1280px+), fully usable on tablet, and mobile for capture, review, measurements and sewing steps.

### 4.1 Home / Dashboard
- "New pattern" primary button. Recent projects as cards (flat thumbnail, name, client, updated).
- Tabs: Projects · Clients (measurement profiles) · Templates.

### 4.2 New project
Three large choices: **From photo** · **From template** · **From block**.
Photo upload: drag-drop, camera on mobile, paste URL. Tips: front view, full length, plain background, back photo optional (improves accuracy).

### 4.3 Analysing
Progress steps: "Reading silhouette → neckline → sleeves → skirt → details." About 5–15 s. Cancellable.

### 4.4 Review design (the critical accuracy step)
```
┌──────────────────────────┬──────────────────────────┐
│  User photo (zoomable)   │  Generated technical flat│
│  [front] [back]          │  [front] [back]          │
├──────────────────────────┴──────────────────────────┤
│ Silhouette  [Fit & flare ▾]        ● high           │
│ Bodice      [Princess seams ▾]     ● high           │
│ Neckline    [Square ▾]             ● high           │
│ Sleeve      [Puff, short ▾]        ◐ medium         │
│ Skirt       [Half circle ▾]        ◐ medium         │
│ Length      [Midi ▾] 75 cm         ● high           │
│ Closure     [Back zip ▾]           ○ guessed (back not visible) │
│ Fit         [Fitted ▾]                              │
├─────────────────────────────────────────────────────┤
│ ⚠ 1 feature guessed — please confirm      [Continue]│
└─────────────────────────────────────────────────────┘
```
- Changing a chip updates the flat drawing live.
- Low-confidence or guessed chips are highlighted and must be confirmed (one tap) before continuing.
- Unsupported results show a red banner with the reason and the closest supported alternative.

### 4.5 Measurements
- Pick a saved profile or create one. Each field has an illustration, a short Mongolian instruction and an optional video.
- Live plausibility checks (e.g., waist > bust + 20 cm triggers a warning, but the user can still save).
- Separate **body measurements** from **fit preferences** (ease preset, length).
- Measurement history per client (dated versions).

### 4.6 Studio (main workspace)
```
┌ Top bar: project name · undo/redo · revision history · [Pro mode] · Export ┐
├────────────┬─────────────────────────────────────────┬─────────────────────┤
│ DESIGN     │  Canvas tabs: [Flat] [Pattern] [Layout] │ INSPECTOR           │
│ Silhouette │                                         │ Selected piece/edge │
│ Bodice     │  (pan/zoom, cm grid, ruler,             │ Lengths, seam pair  │
│ Neckline   │   measure tool, piece labels)           │                     │
│ Sleeve     │                                         │ VALIDATION          │
│ Skirt      │                                         │ ✓ 14 checks passed  │
│ Lengths ▭  │                                         │ ⚠ 1 warning         │
│ Ease ▭     │                                         │                     │
├────────────┴─────────────────────────────────────────┴─────────────────────┤
│ 💬 "Make the skirt 10 cm longer and the sleeves elbow length"     [Send]   │
└────────────────────────────────────────────────────────────────────────────┘
```
- **Flat:** front/back technical drawing generated from the spec.
- **Pattern:** all pieces at true scale with seam allowance, notches, grainlines, labels and cut quantities. Hovering an edge highlights its partner seam on the matching piece.
- **Layout:** pieces on fabric (width selectable: 110 / 140 / 150 cm, folded/open) showing estimated length.
- **Chat:** proposes a diff ("Skirt length 75 → 85 cm; Sleeve: short → elbow"). The user applies or rejects it.
- **Pro mode:** shows construction points and lines, a point and curve editor, dart tools and formula view. Edits create overrides (§6.3).
- Mobile: canvas full-screen, design panel and inspector as bottom sheets.

### 4.7 Output
- **Print:** A4 / Letter tiled (overlap, page grid, assembly marks, 10 cm + 4 in test squares on page 1), A0 copy-shop PDF, SVG. Pre-print checklist: "Print at 100% / Actual size."
- **Cut:** cutting layout, fabric requirement (main, lining, interfacing), cut list table.
- **Sew:** numbered steps with a diagram highlighting the relevant pieces and seams. Each step can be ticked off and progress is saved. Mobile-friendly.

### 4.8 UX rules
- Every edit is undoable. Autosave. Revision history with named snapshots.
- Never show a pattern with failing validation as "ready to print" without an explicit acknowledgement.
- Units toggle cm/in. Default is cm.
- Use sewing terms consistently. Mongolian glossary lives in `i18n/mn/glossary.json`, reviewed by a dressmaker.

---

### 4.9 3D view (added 2026-12-02 by owner decision; reference: `docs/research/clo3d.md`)
The 3D view **shows** the engine's pattern; it never changes geometry and is never the source of accuracy (2D
validation is). It is a fourth canvas tab, **[3D]**, next to Flat / Pattern / Layout.
- **Body:** a mannequin built only from the active measurement profile (never from fit or design).
- **Pieces:** each 2D piece becomes a grid over its outline, with a flat state and a sewn state, and a slider
  between them ("explode"). Placement and sewing are automatic, from piece IDs and the seam graph (`SeamPair`s);
  the user never sews or arranges by hand.
- **Display:** per-piece colours matching the 2D canvas, seam threads, front/side/back camera presets, layer
  switches shared with the Pattern tab. Selecting a piece in 3D selects it in 2D and the inspector, and back.
- **Ease map:** colour each zone by ease (garment minus body, cm) from tight to loose, one legend, tap to read the
  value. It is computed from the pattern and measurements, not from physics.
- **Honesty:** labelled "fit preview"; no drape folds. Unsupported designs show no 3D.
- **Phase B (not v1):** real drape (WebGPU position-based cloth, fabric presets, strain/fit maps) only after the
  dress family passes physical muslin tests (§14).
- **Tee studio exception (owner request, 2026-12-04):** `/studio` may show an experimental drape preview with
  cotton jersey, poplin, linen, denim, wool, silk, and polyester satin presets. A bounded CPU cloth solve uses
  the assembled surface as its rest metric, a smoothly lofted shoulder-to-neck body surface,
  stretch/shear/bend constraints, body collision, and sleeve-over-bodice collision. It preserves the original
  flat-pattern geometry. Settings are illustrative, not measured fabric calibration; general cloth
  self-collision and validated fit prediction remain out of scope.
  The mannequin uses an integrated shoulder-to-neck torso loft and can show shoulders only, full arms and hands
  (relaxed, hands-on-hips, or crossed), or garment only. Woven material previews do not convert the knit tee's
  sewing pattern into a woven pattern. This exception does not change the dress engine's Phase B acceptance
  requirements.
- Client-only rendering (three.js via @react-three/fiber, as in the tee studio); it must not slow the 2D regenerate
  budget (§12 M2: under 300 ms).

## 5. System architecture

```
apps/web (Next.js)
  ├─ UI (React, Zustand store)
  ├─ Route handlers: /api/analyse-photo, /api/chat-edit, /api/export-pdf
  └─ Web Worker: runs engine.draft() off the main thread

packages/schema   Zod schemas + TS types (DesignSpec, Measurements, Project, EditOp, Pattern)
packages/engine   Pure drafting: blocks, modules, assembly, seam allowance, validation
packages/render   Pattern → SVG (screen), flat renderer, PDF tiler (pdf-lib)
packages/layout   Cutting layout estimator
packages/sewing   Seam graph → ordered sewing steps
packages/ai       Provider-agnostic: photo→DesignSpec, text→EditOp[]  (server only)
supabase/         SQL migrations, RLS policies, storage buckets
```

Data flow: `Project` (spec + measurements + overrides) → `engine.draft()` → `Pattern` → renderers, layout, sewing, validation. Derived outputs are cached by hash of their inputs and never edited directly.

---

## 6. Data model

### 6.1 DesignSpec (what the AI outputs and the user edits)
```ts
type Conf = { value: number /*0..1*/; source: 'detected' | 'guessed' | 'user' | 'default' };
type Field<T> = { value: T; conf: Conf };

interface DesignSpec {
  version: 1;
  garment: 'dress';
  fabric: Field<'light_woven' | 'medium_woven' | 'heavy_woven'>;
  fit: Field<'fitted' | 'semi_fitted' | 'relaxed'>;           // selects ease preset
  silhouette: Field<'sheath' | 'a_line' | 'fit_and_flare' | 'shift' | 'empire'>;
  bodice: {
    shaping: Field<'darts' | 'princess_shoulder' | 'princess_armhole'>;
    waistSeam: Field<'natural' | 'empire' | 'dropped' | 'none'>;
    neckline: Field<'round' | 'scoop' | 'v' | 'square' | 'boat'>;
    necklineDepthFront_mm?: number; necklineWidth_mm?: number;
    backNeckline: Field<'round' | 'scoop' | 'v'>;
    straps?: never; // v2
  };
  sleeve: {
    type: Field<'sleeveless' | 'cap' | 'short' | 'elbow' | 'three_quarter' | 'long'>;
    style: Field<'plain_set_in' | 'puff_top' | 'puff_top_bottom'>;
    hem: Field<'plain' | 'cuff' | 'elastic'>;
  };
  skirt: {
    type: Field<'straight' | 'a_line' | 'six_gore' | 'half_circle' | 'full_circle' | 'gathered'>;
    length: Field<'mini' | 'knee' | 'midi' | 'ankle' | 'floor'>;
    length_mm?: number;               // overrides named length (waist→hem)
    fullnessFactor?: number;          // gathered only, e.g. 1.5–2.5
  };
  closure: Field<'center_back_zip' | 'side_zip' | 'front_buttons'>;
  finish: Field<'facings' | 'full_lining' | 'bodice_lining'>;
  pockets: Field<'none' | 'in_seam'>;
  unsupported: Array<{ reason: UnsupportedReason; note: string }>; // non-empty → engine refuses
  notes?: string;                     // free text from AI, never used for geometry
}
```

### 6.2 Measurements (mm)
The measurement set follows the Aldrich drafting system exactly. See `docs/drafting/measurements.md` for definitions, test fixtures, derived values and plausibility rules.
Required: `height, bust, waist, hips, backWidth, chest, shoulder, neck, topArm, wrist, napeToWaist, frontShoulderToWaist, waistToHip, waistToKnee, waistToFloor, sleeveLength`.
Derived (read-only, overridable in Pro): `dart, armscyeDepth`.
Optional: `highHip, napeToBustPoint, elbow`.
Each profile also has `fitCorrections` (e.g., `swaybackAdjust_mm`, `forwardShoulder_mm`, `fullBust`): v1 stores these, and v1.1 applies them.

### 6.3 PatternProject
```ts
interface PatternProject {
  id; ownerId; clientId?; name;
  spec: DesignSpec;
  measurementProfileId; measurementsSnapshot: Measurements; // frozen copy used for this draft
  paramOverrides: Partial<EngineParams>;  // ease values, lengths, dart intake etc.
  geometryOverrides: GeometryOverride[];  // Pro edits
  sourceImage?: { path; backPath? };
  revisions: RevisionRef[];
}
interface GeometryOverride {
  id; pieceId; anchor: StablePointId;  // e.g. "front_bodice.side_waist"
  op: 'move' | 'curve_handle' | 'dart_rotate' | 'slash_spread';
  params: Record<string, number>;
  status: 'active' | 'orphaned';       // orphaned if anchor disappears after a module change
}
```
**Override replay rule:** after every regeneration, replay overrides onto stable point IDs. If an anchor no longer exists (e.g., the user switched from darts to princess seams), mark the override `orphaned` and show it in the Inspector. Never silently drop it.

### 6.4 Pattern (engine output, derived)
```ts
interface Pattern {
  pieces: Piece[]; seams: SeamPair[]; notches: Notch[];
  validation: ValidationResult[]; meta: { engineVersion; inputHash };
}
interface Piece {
  id; name_mn; name_en; cutQty; cutOnFold: boolean; mirrorPair: boolean;
  grainline: { from: Pt; to: Pt };
  seamLine: Path; cutLine: Path;          // cutLine = seamLine offset by allowance per edge
  edges: Array<{ id: StableEdgeId; path: Path; allowance_mm: number }>;
  points: Record<StablePointId, Pt>;      // named construction points
  constructionLines?: Path[];             // Pro mode only
  labels: { text; at: Pt }[];
  material: 'main' | 'lining' | 'interfacing';
}
interface SeamPair { a: StableEdgeId; b: StableEdgeId; intendedEase_mm: number; tolerance_mm: number; }
```

### 6.5 EditOp (what chat and UI produce)
```ts
type EditOp =
  | { kind: 'setSpec'; path: string; value: unknown }          // e.g. "skirt.length_mm", 850
  | { kind: 'setParam'; key: keyof EngineParams; value: number }
  | { kind: 'geometry'; override: GeometryOverride };
```
Chat edits return `EditOp[]` plus a human-readable summary. The UI shows a diff before applying.

---

## 7. Drafting engine

### 7.1 Drafting system — DECIDED: Aldrich
Primary system: Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 5th ed. Cross-check: Shoben & Ward. Technique reference only: Joseph-Armstrong.
**`docs/drafting/` is the drafting source of truth.** Implement blocks and modules exactly as written there. Steps marked `VERIFY` or `TODO(pattern-maker)` must carry that marker in code and stay behind sign-off. A pattern-maker on the team must sign off on every block. Every block function cites the source page.

### 7.2 Structure
```
blocks/      bodiceBlock(m, ease) · sleeveBlock(m, armhole) · skirtBlock(m, ease)
modules/
  bodice/    darts · princessShoulder · princessArmhole · waistSeam variants
  neckline/  round · scoop · v · square · boat  (front & back)
  sleeve/    sleeveless(armhole facing) · plainSetIn · puffTop · puffTopBottom · lengths
  skirt/     straight · aLine · sixGore · halfCircle · fullCircle · gathered
  closure/   cbZip · sideZip · frontButtons (extension + facing)
  finish/    facings · lining
  pockets/   inSeam
assemble.ts  spec + measurements + params → apply modules in order → Pattern
allowance.ts per-edge seam allowance (defaults below)
validate.ts  §8
```
Module order: blocks → bodice shaping → neckline → closure → sleeve (drafted from the final armhole) → skirt (matched to the final bodice waist) → finish pieces → pockets → allowances → notches → validate.

### 7.3 Fit presets (from Aldrich; see `docs/drafting/bodice-block.md`)
| `fit` | Block | Bust ease (total) | Waist shaping (half-block) | Hip ease (total) |
|---|---|---|---|---|
| fitted | close fitting bodice (ALD p.16) | 10 cm | classic: to waist + 6 cm | 5 cm |
| semi_fitted | easy fitting bodice (ALD p.18) | 14 cm | 9 cm total shaping | 5 cm |
| relaxed | easy fitting bodice | 14 cm | 4 cm, side seams only (TODO pattern-maker) | 5 cm+ |

Sleeve-head ease: measured, valid range `[1.0, 3.5] cm` for plain set-in sleeves (calibrate on muslins). Gathered heads use a gather ratio check instead.
Seam allowances and hems: `docs/drafting/adaptations.md` §5.

### 7.4 Geometry library
M0 spike: evaluate `@freesewing/core` (points, paths, Bézier ops, offset) vs a small in-house library. Decide by: curve length accuracy, path offset quality on tight curves, ability to keep stable point IDs, and bundle size. Polygon offset/intersection fallback: Clipper2 (WASM/JS port).

---

## 8. Validation suite (runs on every draft)
| Check | Rule | Severity |
|---|---|---|
| Closed outlines | every piece seam and cut line is closed, with no self-intersection | error |
| Seam pair length | \|len(a) − len(b) − intendedEase\| ≤ tolerance (default 1 mm) | error |
| Sleeve cap ease | cap length − armhole length within the configured range | error |
| Notches | each notch has a partner at the same distance along the paired edge | error |
| Dart legs | equal length ±0.5 mm. Dart closes cleanly along the seam line | error |
| Waist match | bodice waist total = skirt waist total (+ intended ease) | error |
| Grainline | present, inside piece, within the piece's bounding box | error |
| Allowance | every edge has allowance ≥ 0; cut line outside seam line | error |
| Plausible size | pieces within sane bounds for the measurements | warning |
| Measurements | plausibility rules (§4.5) | warning |

Tests: property-based tests (fast-check) that run the full module matrix across a set of measurement profiles (XS–3XL plus asymmetric extremes) and assert every **error** check passes.

**Physical validation (not automatable, required before a module ships):** a muslin of each block and module is sewn on at least 2 real bodies and signed off by the pattern-maker. Status is tracked in `docs/fit-log.md`.

---

## 9. AI layer (`packages/ai`, server-only)

### 9.1 Photo → DesignSpec
- Input: front image (required), back image (optional).
- Model: a multimodal LLM with **structured output / tool calling** that returns JSON validated by the `DesignSpec` Zod schema. Retry once on schema failure.
- The prompt includes: the allowed enum values only, the definition of each option (with reference descriptions), and instructions to set `source: 'guessed'` for anything not visible and to fill `unsupported` when applicable.
- Post-processing: drop invalid enums, clamp numbers, fill defaults with `source: 'default'`.
- Eval set: about 100 labelled dress photos (`evals/photos/`) with ground-truth specs. Track per-field accuracy. CI fails if accuracy regresses more than 3 percentage points.

### 9.2 Chat → EditOp[]
- Input: current spec, current params, validation state, the user message.
- Output: `EditOp[]` plus a short summary in the user's language. Never coordinates.
- If the request is out of scope (e.g., "make it asymmetric"), explain why and suggest the nearest supported edit.

### 9.3 Assistant Q&A
Explains drafting and sewing steps using the current project's pieces. Read-only. Does not change the project.

---

## 10. Tech stack
Next.js (App Router) + TypeScript strict · pnpm workspaces (Turborepo optional) · Tailwind + shadcn/ui · Zustand (project store with undo/redo via patches) · Zod · Supabase Postgres/Auth/Storage with RLS · pdf-lib for PDFs · SVG canvas with custom pan/zoom (Konva only if SVG performance fails) · Web Worker for `draft()` · Vitest + fast-check · Playwright for E2E · next-intl for i18n (mn, en).

---

## 11. Database (Supabase)
```sql
profiles(id uuid pk references auth.users, display_name, locale default 'mn', units default 'cm', created_at)
clients(id uuid pk, owner_id uuid, name, phone, notes, created_at)
measurement_profiles(id uuid pk, owner_id uuid, client_id uuid null, label, measurements jsonb, fit_corrections jsonb, created_at)
projects(id uuid pk, owner_id uuid, client_id uuid null, name, spec jsonb, measurements_snapshot jsonb,
         param_overrides jsonb, geometry_overrides jsonb, source_image_path text, back_image_path text,
         thumbnail_path text, updated_at, created_at)
project_revisions(id uuid pk, project_id uuid, label text null, snapshot jsonb, created_at)
sewing_progress(project_id uuid, step_id text, done boolean, primary key(project_id, step_id))
ai_requests(id uuid pk, owner_id uuid, kind text, input_ref text, output jsonb, model text, ms int, created_at) -- for evals and debugging
```
RLS: owner-only on all tables. Storage buckets: `source-images` (private), `thumbnails` (private, signed URLs).

---

## 12. Milestones (build in order; each ends with a demo and review)

**M0 — Foundations & engine spike**
Monorepo, schemas, CI, i18n skeleton. Geometry library decision (§7.4). Draft the **bodice block** from one measurement profile and render it as SVG.
✅ Accept when: bodice block renders at true scale. Unit tests check closed outlines and dart legs. The pattern-maker compares against a hand draft (±2 mm).

**M1 — Engine v1 (no AI, no fancy UI)**
All blocks and modules in §7.2, seam allowances, notches, validation suite, property tests across the full matrix.
✅ Accept when: all error checks pass across the full matrix × 8 profiles. Muslins of the block set sewn and signed off.

**M2 — Studio v1**
Template entry, measurement profiles, Studio with Flat + Pattern tabs, design panel (chips and sliders), inspector with seam-pair highlighting, validation panel, undo/redo, autosave.
✅ Accept when: a user builds a dress from a template and changes any option, and the pattern regenerates in under 300 ms with validation shown.

**M2b — 3D fit preview** *(added 2026-12-02)*
§4.9: 3D tab with measurement-driven body, automatic flat→sewn pieces from the seam graph, piece colours, seam
threads, 2D↔3D selection sync, ease map with legend.
✅ Accept when: every supported design in the matrix shows in 3D with all seam pairs joined (gap < 2 mm), the ease map
matches the 2D ease values within ±5 mm, and the 2D regenerate stays under 300 ms.

**M3 — Print**
Tiled A4/Letter and A0 PDFs with test squares and assembly marks, plus SVG export.
✅ Accept when: the printed test square measures exactly 10.0 cm. Tiled pages assemble without gaps. A sewn garment made from the printed PDF matches the screen pattern.

**M4 — Photo → spec + chat edits**
Photo upload, analysing screen, review-design screen with confidence, unsupported handling, chat edit with diff preview, eval set and CI gate.
✅ Accept when: per-field accuracy ≥ 85% on the eval set for silhouette, neckline, sleeve type and skirt type. Unsupported photos are refused correctly ≥ 90% of the time.

**M5 — Pro mode**
Construction lines, point and curve editing, dart rotation, slash-and-spread, overrides with replay and orphan handling.
✅ Accept when: overrides survive measurement changes. Orphaned overrides are surfaced. Validation catches seam mismatches created by edits.

**M6 — Cut & Sew**
Cutting layout estimate (greedy placement with grain, fold and fabric width), cut list, sewing steps from the seam graph with highlighted diagrams, progress tracking.
✅ Accept when: the fabric estimate is within ±10% of the pattern-maker's manual layout for 5 test dresses.

**M7 — Accounts & polish**
Auth, dashboard, clients, revision history, mobile passes, Mongolian glossary review, onboarding.

---

## 13. Open decisions [DECIDE]
1. Primary user for v1 (recommended: dressmakers/ateliers).
2. ~~Drafting system~~: **decided, Aldrich.** Still needed: ALD p.79–98 (skirts), p.109–130 (dresses, facings), p.177–190 (drafting for individual figures). See `docs/drafting/README.md`.
2b. Enclosed-seam allowance: 1.0 cm (home-friendly) or 0.5 cm (Aldrich industry)?
3. Who is the pattern-maker for sign-off and muslin testing?
4. AI provider and model for vision.
5. Traditional deel: separate garment family after v1, or earlier?
6. Pricing model (free tier limits, pro subscription, per-pattern).
7. Timeline per milestone.

## 14. Risks
| Risk | Mitigation |
|---|---|
| Patterns look right but don't fit | Cited drafting system, pattern-maker sign-off, muslin log, never skip M1 sign-off |
| AI misreads photos | Confidence + mandatory confirmation of guessed fields, eval set with CI gate |
| Scope creep (cloth physics, grading, more garments) | §2.2 out-of-scope list; 3D stays a preview (§4.9) until Phase B is approved; new families only after the dress family passes physical tests |
| Print scale errors | Test squares, "actual size" checklist, A0 option |
| Overrides break after regeneration | Stable point IDs, replay with orphan state, tests |
| Licence contamination | No GPL code; keep MIT notices |
