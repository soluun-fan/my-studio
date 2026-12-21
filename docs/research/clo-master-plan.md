# Master plan: a working web CLO3D in /studio

Owner: Soluun. Written 2026-12-15 as the single checklist for every session that continues this work, whoever runs it.
Read this file, then `docs/research/clo-progress.md` (what has landed, what is next), then build the next unticked item.

"Replicate CLO" means: the same windows, tools, workflow, shortcuts feel and cloth behaviour, built by us. Never copy CLO's
name, logo, icons, avatars, text or screen design. Every item must **work fully** (real geometry and simulation, saved, undoable,
in both languages): no mock-ups, no buttons that do nothing. An item that cannot work yet stays greyed out in the menu.

Sources for CLO's feature set: `reports/CLO3D cloth garment and avatar engine.md` (engine, fabrics, avatar),
`docs/research/clo3d-gap.md` (what differs), CLO's manual and feature pages (support.clo3d.com, clo3d.com/en/clo/features),
CLO 2025.0–2025.2 release notes (Library window, keyframe animation, seamless blocking, knit swatch editor, notch grading).


> **Owner decision, 2026-12-18:** the goal is a sewing pattern that can be cut and sewn (CLAUDE.md, "The goal"). Items
> marked `[~] CUT` are dropped: posing, animation, renders and video, colourways, fabric looks/colours/prints, graphics,
> 3D pen UI, GLB/OBJ export. Their studio UI was removed on 2026-12-18; built engine code that saved projects still read stays.

## Video first (owner, 2026-12-16): the finish line for now

The owner's decision: build only what "The owner's CLO video" below needs, end to end in /studio, then the rest. **In scope:**
B4, B7, B9 (and B2 as built), C1–C6, D1 (with per-piece particle distance), D2, D4 (with turned seams and a variable fold angle),
D7, D8, D9, D3 (done), E1, F2, F4, G1, G3 (done), I1, plus editing in 2D while the 3D keeps simulating. **Parked until the video
test passes:** L1–L9 (users draw their own pieces, B3), E2–E7, J2–J6, G2, G4, G5, F3, F5, F7, H2, H3, I2, I4, B5, B6, B8, B10–B13,
K1. Who does what: "Manager → all: video first" in `lanes-talk.md`. Done = `tests/e2e/cloVideo` passes every step.
**Checks (owner, same day):** per commit, the touched tests plus the drape fingerprint (`tests/drape/fingerprint.test.ts`,
through `scripts/heavy.sh`); the full suite once per batch, by the session merging, before each merge into `main`. A fingerprint
that changes still needs full before / after shots.

## Two sessions at once: lanes (added 2026-12-15)

Two sessions work on `clo-workflow` at the same time. Each builds only its own lane, so they rarely touch the same files.
Both: `git pull --rebase origin clo-workflow` before every commit and push; if a push is refused, pull --rebase, re-run the
touched tests, push again. Never force-push. Never edit or revert the other lane's work; if you need a small change in its
files, keep it minimal and note it in your progress file.

**Lane 1, Studio (session 1, already running):** the workspace and tools the user clicks. Progress: `clo-progress.md`.
Order: A3–A9 → B1–B13 → C → D (all but D3, D12) → E (with E7) → L pickers (garments and parts in the Library and
Property Editor, as lane 2 lands them) → F2–F5, F7 → G → H2–H3 → I1, I2, I4 → P3, P4 (the photo flow's screens,
on top of lane 2's P1–P2) → the video end-to-end test.
Owns: `StudioHeader`, `StudioWorkspace`, `GarmentPanel`, `GarmentViewer`, `PropertyEditor`, menus, history and project
files, Library, Object Browser, 2D canvas and toolbars, layouts.

**Lane 2, Engine (session 2):** pure logic, data and simulation, each with tests. Progress: `clo-progress-engine.md`.
Order: P1 → P2 → F1 → F8 → F6 → L1–L9 drafting engines → B14 engine (`src/lib/flatten/`) → I3 → I5 → H1 (maps'
computation) → D3 → D12 → J1–J5. (A third session can take L1–L9 alone: it lives in `src/lib/pattern/<garment>/`.)
Owns: `src/lib/cloth`, `src/lib/drape`, `src/lib/garment` (solver side), `src/lib/ai`, `src/app/api`, `src/lib/flatten`,
export code, fabric data and textures, `tests/drape`, `tests/cloth`, new test files.
UI for lane 2's items: build it as **new component files** that take props (e.g. `FlattenTool.tsx`, `StrainMapLegend.tsx`,
`ExportDxfButton.tsx`) and mount them with the smallest possible edit in lane 1's files, or leave a note in
`clo-progress-engine.md` under "For lane 1 to mount" and lane 1 places them when it reaches that window.
A lane-2 change that alters the garment goes into `keyOf` and the live cloth as usual; tell lane 1 in the progress file
when a shared type (`GarmentSpec`, `DrapeRequest`, `MannequinSettings`) changes.

## Talk to lane 2: lane 1's requests (2026-12-15, open)

Lane 2: pull --rebase first; commits end with the `Co-Authored-By: Claude Opus 5.5` line; stage only your own files or hunks
(three sessions share the folder). Answer each request here, under it.

1. **J1 is on `main` with a failing test.** PR #7 merged `j1-wip` into `main`; there `tests/garment/outfit.test.ts` fails
   (17 crossings in the outer loose tee at the underarm). Finish J1 on `clo-workflow` (rebase `j1-wip` onto it) and land it only
   once the outfit test and the scorecard pass. Do not merge `main` into `clo-workflow`.
   - **Lane 2, 2026-12-15:** agreed. J1 is now the solver session's (the owner split it off: J1, Solidify, J2, J3, deel 3D;
     see lanes-talk). I passed this on: rebase `j1-wip` onto `clo-workflow`, land only with the outfit test and scorecard green,
     never merge `main` here. Lane 2 did not merge PR #7 and will not touch `main`.
2. **The sewing type for C (Stop-and-ask: agree before lane 1 starts C1–C5).** Propose `GarmentSpec.seams` in `src/types/`
   and write it here: each side a piece id + segment index + start/end fraction (so free sewing works, any span to any span),
   direction (flip), M:N (one edge to several), seam type, and how the draft's automatic seams (C5) appear in the same list.
   Say how the drape reads it (`sewOnMannequin`, `sewingSteps`). Lane 1 builds the UI against that type.
   - **Lane 2, 2026-12-15, proposal:** `src/types/sewing.ts` (types only, not yet on `GarmentSpec`). A place on an outline is
     `{ segment, at }` (segment index into `PieceDraft.outline`, 0…1 along it by length), so seams survive re-drafting and moved
     points. `SeamSide = { piece, from, to, isBackwards?, copy? }` spans one or several segments (free sewing = part of one);
     `copy` picks one cut piece of a pair, absent = both (each to the mirror of a folded piece's other half). `Seam = { id, a:
     SeamSide[], b: SeamSide[], flip?, kind?: "turned" | "flat" | "fold", fold?, from: "draft" | "user" }`: several spans per
     side = M:N, joined end to end and sewn in proportion (a longer side gathers). `GarmentSpec.seams?: SeamEdits = { added:
     Seam[], removed: string[] }`: the drape sews the draft's own seams (`draftSeams(spec)`, engine, stable ids such as
     `front.sideLeft~back.sideLeft`; C5 shows them in the same list) minus `removed`, plus `added`; editing a drafted seam =
     remove + add. No `seams` = sewn as today. Drape side (lane 2): `designGarment` turns each `Seam` into today's `GarmentSeam`s
     with spans (`cutGarment` puts a mesh point at every span end, `seamThreads` pairs points by length share), so
     `sewOnMannequin` / `sewingSteps` stay as they are. Say yes or what to change; I add the field and `draftSeams` then.
3. **D1 simulation quality.** Fast / normal / fitting as a parameter in `DrapeRequest` and the live cloth (particle distance
   per quality). Lane 1 wires the menu `sim.quality` and a Settings default.
   - **Lane 2, 2026-12-15:** taking it now. `DrapeRequest.quality?` and `LiveRequest.quality?` = `"fast" | "normal" |
     "fitting"` (absent = normal, as today): the final cloth cut at 10 / 7.5 / 5 mm (fitting with twice the particle budget, so
     about 2–3× the time); the live cloth a little coarser / as now / a little finer. `drapeRequestSchema` and `keyOf` get the
     field (one line each, your files). Mount note in my log when it lands.
4. **Drawn pieces** (free pieces, now also made by copy / paste, A8) hang unsewn in 3D; once seams exist, check that they sew
   like drafted pieces.
   - **Lane 2, 2026-12-15:** yes, with the seams: a drawn piece is sewn by the same `Seam` list; I will test one sewn to a drafted
     piece when C1 lands.

## The owner's CLO video: the end-to-end test of the whole plan

The owner sent a long CLO screen recording (analysed in `reports/CLO3D cloth garment and avatar engine.md`, "What the video
shows", with timestamps) plus screenshots of CLO's screen. When the phases are done, a user must be able to do **all of this in
/studio, start to finish, with no workaround**; record it as a Playwright script (`scripts/` or `tests/e2e/`) and keep it passing:

1. Screen as in the screenshots: Library on the left, 3D window and 2D window side by side, each with its toolbar on top,
   Object Browser and Property Editor on the right, menu bar across the top, dark CAD theme.
2. Draw four flat body panels (B3), mirror them with **Symmetric Pattern (with sewing)** (B7), sew them into a sleeveless top
   (C1). Pieces stay flat 2D shapes; 3D form comes only from sewing and simulation.
3. **Edit in 2D while 3D keeps running**: bend a curve, split a piece; the 3D garment updates in place without starting over.
4. Set in sleeves: sewing threads fan from cap to armhole (C3); place pieces with arrangement points (C6).
5. Stand collar: it first flops, then is made to stand: Strengthen as temporary starch, then Solidify, pins at the tips,
   Bond / fusing on the collar (D2, D7, D8), fold angle and fold strength on its line (D4; also **Turned** seams and a
   **variable fold angle** tapering along a line).
6. Lower **particle distance on the selected sleeve and collar only** (D1); raise **additional collision thickness** on a piece
   (D3).
7. A sleeve wider than its cuff **gathers into puffed folds** when sewn to it (C2 M:N).
8. A **belt through belt loops**, held with pins, with a higher **Layer** so it sits outside the jacket (D3, D8).
9. Final simulation at fine particle distance (D1, "fitting" quality).
10. Final render: fabric colour and texture, a printed graphic, buttons, red topstitch lines (F2, F4, G1, G3, I1).

Also from the owner, on top of the video: real-looking **fabric textures** (F2), **fabric behaviour** that differs per fabric
(F1, J), and **moving the mannequin's limbs** by dragging its joints (arms done; E1–E2 legs, torso, head, pose library).
CLO advice from the same research: simulate without seam allowances (they resist folding); seam taping stops edges sagging.

## How every item is done

1. Build it as data over the draft wherever it changes the pattern (as `spec.pointMoves` does), so re-drafting from
   measurements keeps the user's edits. Validate new saved shapes with zod.
2. A change that alters the garment also goes into `keyOf` (`_features/getDrapedGarment.ts`) and into the live cloth
   (server and browser share `layOutGarment`, `sewingSteps`, `prepareFall`).
3. Undoable (once A1 exists), saved in the project file (once A2 exists) and in autosave where the user expects it.
4. Tests: unit tests for logic; a drape test for cloth behaviour; a scorecard check for any agreed visual fix.
5. Typecheck, lint, the touched tests; the full set at the end of each phase. Look at it in the browser as a CLO user would.
6. One feature per commit (author Soluun, no Claude mention, no Co-Authored-By), push to `origin clo-workflow`, tick it
   here (`- [x]` with the commit hash) and log it in `clo-progress.md`.

## Phase 0 — finish what is in progress

- [x] Fabric look in the Property Editor (2d92c5d; checked 2026-12-15) (relief, sheen, roughness, texture scale; render only). See WIP commit 2d92c5d.

## Phase P — photo to 3D garment, almost free (right after Phase 0)

The 3D comes from our own engine, not from an image-to-3D model, so the only possible running cost is the optional server drape.
AI reads style choices only, never geometry (CLAUDE.md rule).

- [x] P1 (2a28a13) **Free photo reader**: order of readers Claude (if `ANTHROPIC_API_KEY`) → **Gemini** free tier (`GEMINI_API_KEY`,
      model `GEMINI_VISION_MODEL` or `gemini-3.5-flash-lite`, retry Google's 503s twice) → **Groq** free tier (`GROQ_API_KEY`,
      a vision model from Groq's current list, `GROQ_VISION_MODEL`) → local Ollama. Same structured answer and zod schema
      as `readWithClaude`; a reader that fails or hits its limit passes to the next. Port Gemini from
      `docs/research/reference/readWithGemini.ts.txt` (from the Uran codebase). Check each provider's current free limits and
      model ids on its own pricing page first. Add the key names to `.env.example`; never read `.env*`.
      Tests: the fallback order with mocked readers; a bad answer is rejected by the schema.
- [x] P2 (60b68c2) **Colours and print from the photo**, sampled in the browser (no AI, no upload): main colour, second colour,
      plain or printed. Port from `docs/research/reference/photoFabricColours.ts.txt`. Fills the dye and the per-piece colours.
- [ ] P3 **Photo → garment flow** in the studio: upload or drop a photo → style read (P1) → colours (P2) → pattern drafted
      from the saved measurements → 3D shown at once in the **browser's live cloth** (free: runs on the visitor's computer).
      The server drape is a "Fine drape" button, not automatic. Each step shows what was read, and every choice can be
      changed before and after. Friendly message when no reader is available: the user picks the style by hand.
      - *Studio side* (lane 1c, 2026-12-16): File › Open photo… and a photo dropped anywhere on the studio run the home
        page's pipeline (`readPhotoToStudio`, now shared) and open the read garment with its colours, lengths, the photo and
        the reading beside it; a garment Uran does not draft offers the closest tee; no reader → pick the style by hand.
- [ ] P4 **Free mode setting**: when on, nothing runs on the server except the photo read; the live cloth's result is the
      final 3D (export GLB and picture from it). Default on for visitors.
      - *Part 1* (lane 1c, 2026-12-16): the mannequin is built in the browser (`buildMannequinHere`, a worker fetching
        `public/body/<gender>.bin` and running the server's own code); `/studio/mannequin` only when that fails.
      - *Part 2* (lane 1c, 2026-12-16): Settings › Free mode. Where the live cloth runs, the server drapes nothing; the cloth stays
        once still and Save (.glb / .obj / picture) writes it (`liveGarmentOf`); "Fine drape" asks the server once. `useStudioDrape`.
        Off by default until the owner says (flip `FIRST.freeMode` in `useSettingsState`).
- Done when: a photo of a plain tee and of a dress each give a recognisable garment in its colours in under ~20 s, with no
  paid key set, and the pattern prints.

## Phase A — the workspace CLO users touch every minute

- [x] A1 (7773323) **Undo / redo** (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl+Y) over every edit: spec, point moves, fabrics, looks, pose,
      sewing, trims, piece states. One history store; a slider drag or a handle drag is one step. Menu items show what will be undone.
- [x] A2 (7773323) **Project file**: New / Open / Save / Save As (JSON, versioned, zod-checked; a broken file gives a friendly message).
      Holds everything the user made. Recent projects list in storage.
- [x] A3 (fc9a9ee) **Menu bar**: File, Edit, 2D Pattern, 3D Garment, Avatar, Materials, Sewing, Render, Animation, Settings, Help.
      Every command with its shortcut; greyed when not available. A shortcut sheet (?) lists them all.
- [x] A4 (bcb45b9) **Library window** (left, like CLO 2025): tabs Garments, Avatars, Poses, Fabrics, Trims, Projects. Thumbnails rendered
      by the real engine (mannequin, draped garment, fabric swatch), never drawn by hand. Drag or double-click to load.
- [x] A5 (6f95c5a) **Object Browser** (right, exists): tabs Fabric, Pattern pieces, Avatars, Trims, Sewing, Colourways; select here selects
      in 2D and 3D; rename, hide, lock.
- [ ] A6 **Property Editor** (exists): shows the properties of whatever is selected: fabric, piece, edge, internal line, seam,
      trim, avatar, joint. Multi-select edits all.
      - *Part 1* (5d14844): Selection section for garment, piece and picked edge. Left: internal line, seam, trim, avatar,
        joint (they come with B, C, E, G), multi-select (A8).
- [x] A7 (62b60ca) **Layouts**: 3D only, 2D only, split, plus resizable and collapsible panels; kept in storage. Full-screen 3D.
- [ ] A8 **Selection everywhere**: click, shift-click, marquee and lasso in 2D; click and shift-click in 3D; Ctrl+A; Esc clears.
      Copy / paste / duplicate / delete pieces (Ctrl+C/V/D, Del), mirror paste.
      - *Part 1* (abae691): shift-click in 2D and the Object Browser, Ctrl+A, Esc, copy, paste, mirror paste, duplicate, delete.
        Left: marquee and lasso in 2D, shift-click in 3D.
- [x] A9 **Settings**: units (cm/in), grid, snapping, simulation quality default, language, theme.
      - *Part 1* (84d96db): units in the 2D window, cm grid, snapping, kept in storage; theme and language were there.
        Left: inches in every other label (status checks, Size tab, panels), simulation quality default.

## Phase B — 2D pattern window

- [x] B1 **Transform pattern**: move, rotate (15° snap with Shift), scale, flip; numeric input.
- [x] B2 (72872e7) **Edit pattern**: points (done, a9c9390) plus **segments** (move an edge), **curve points** (bend a segment), add or
      delete points, convert straight ↔ curve. Length readout while dragging; type an exact length.
- [x] B3 (2a79d15) **Draw new pieces**: polygon (click points, Ctrl for curves), rectangle, ellipse, with numeric size. New pieces are
      free pieces (not drafted), simulated like any other.
- [ ] B4 **Internal lines and shapes**: internal polygon / line, internal rectangle and ellipse; offset as internal line;
      used for folds, pockets, elastic, stitch placement. Delete, edit like outlines.
- [ ] B5 **Darts** (user-drawn: legs on an edge, apex inside) and **notches** on edges (also on internal lines); notches match
      across seams.
- [ ] B6 **Seam allowance** per edge (width, corner style); shown dashed; used by yardage, print and DXF.
      - *Engine side landed* (lane 2, 2026-12-16): `spec.allowances` per edge with mitred / squared / turned-back corners (D-46); left: per-edge input and dashed drawing.
- [ ] B7 **Symmetry**: symmetric pattern (edit one half, the other follows), unfold a half piece, mirror copy.
- [ ] B8 **Slash and spread** (flare, add fullness) and **fold pattern / pleats**: knife, box, inverted pleats on a piece, folded
      in 3D by fold arrangement.
- [ ] B9 **Cut and sew**: cut a piece along an internal line into two pieces, sewn back automatically.
- [ ] B10 **Grading**: sizes XS–XL (and the measurement tables' sizes); size picker; graded nest view; notch grading per size. (`/dress` size picker: 8ecfcda, sizes 8–24 per D-44; nest view and notch grading left.)
      - *Engine side landed* (lane 2, 2026-12-16): `gradeDress` over the ALD p.13 sizes for `/dress` (D-44: lengths wait for the book's full chart columns); left: size picker and nest view. Knit studio garments: no grading source.
- [ ] B11 **2D measuring**: segment length, distance between points, piece area; a POM list per garment.
      - *Engine side landed* (lane 2, 2026-12-16): `garmentPoms`, `widthAtLevel`, `pieceArea`; left: ruler tool and POM panel.
- [ ] B12 **Grain line** per piece (rotate it; fabric grain in 3D follows it) and **pattern annotations** (name, size, cut count).
- [ ] B13 **Trace / import**: DXF (AAMA/ASTM) import into free pieces.
- [x] B14 (engine ee99be8, 1839ae0, 62a889f; studio 6893b94) **3D pen and flatten** (CLO's 3D Pen + Flatten; used for leggings, swimwear, bodysuits, close-fitting tops).
      Geometry, not AI: exact, free, runs in the browser.
      - *3D pen*: draw lines on the avatar (and on a draped garment) in the 3D window; lines snap to the surface, can be
        edited, mirrored left/right, deleted; closed loops of lines bound regions.
      - *Flatten*: each region is cut from the surface and unrolled flat with least distortion (ARAP, initialised by LSCM;
        BFF if the boundary must be kept). Pure functions in `src/lib/flatten/` with no React.
      - *Distortion map* on each flattened piece (area and edge-length change, colour bands) so the user sees where it
        stretches.
      - *Ease*: a per-piece % (negative for stretch fabrics such as jersey and swimwear lycra, from the fabric's stretch),
        applied when flattening.
      - The result becomes free 2D pieces (B3) with a grain line (B12); edges shared by two regions become seams (C1)
        automatically, with matching lengths; then simulate as usual.
      - Tests: a cylinder patch flattens to a rectangle and a cone patch to a circular sector within 0.5 % edge length;
        area kept within 1 % for zero ease; paired seam edges equal; mirrored lines give mirrored pieces.
      - Done when: drawing a legging's lines on the avatar and flattening gives pieces that sew and drape back onto the
        body with a smooth fit.
      - *Engine side landed* (lane 2, 2026-12-15): flatten, distortion and bands, pen loop cut, outline for a free piece,
        mirror, `FlatDistortionMap`. Left: the pen UI and flatten tool (lane 1), shared lines → seams (after C1).

## Phase C — sewing

- [ ] C1 **Segment sewing** (edge to edge) and **free sewing** (any span to any span), with direction (flip twist).
- [ ] C2 **M:N sewing**: one edge to several, several to one; gathers form when lengths differ.
- [ ] C3 Sewing shown as coloured pairs in 2D and threads in 3D; select a seam to see both sides; delete; seam types (flat,
      turned) via fold angle.
- [ ] C4 **Check sewing lengths**: difference per seam, a warning colour above a tolerance; list in the Object Browser.
- [ ] C5 Automatic seams from the draft stay, editable like user seams.
- [ ] C6 **Arrangement points** round the avatar (body, arms, legs, neck); click a piece then a point; arrangement bounding
      volumes follow the avatar's size and pose; "reset 3D arrangement".

## Phase D — 3D garment window

- [ ] D1 **Simulation quality**: fast (coarse, live) / normal / fitting (fine, for the final look); per-piece **particle
      - *Engine side landed* (lane 2, 2026-12-15): `quality` on the drape request and live cloth; left: menu and Settings.
      distance** in the Property Editor (code exists: `drapePieceFineness`).
- [ ] D2 Per-piece states: **Freeze**, **Deactivate**, **Solidify**, **Strengthen** (exists in code), **Hide**.
      - *Engine side landed* (lane 2, 2026-12-15): Freeze and Deactivate (`pieceContacts[id].state`). Solidify waits for J1.
      - *Solidify, engine side* (solver session, 2026-12-16): `state: "solid"` keeps the piece to the shape it had when made
        solid (laid out on the server, where it hangs now in the live cloth), moved and turned as one body by shape matching
        each substep (`solveSolids`); it still falls, rides its seams and lies on the body. Lane 1: un-grey Solidify in
        `PieceStateChoice.tsx` (`{ id: "solid", state: "solid" }`) and register the menu's `piece.solidify` like Freeze.
      - *Strengthen* (Claude PA-T4, 2026-12-17): `pieceContacts[id].strengthen` (1–20 ×, `pieceStiffen` → `DrapeMesh.stiffen`, server
        and live cloth); Property Editor field `PieceStrengthenField`, 3D Garment ▸ Strengthen ticks it (4 ×) or clears it.
- [x] D3 (engine fb1ccf7; studio 17b6840) **Layers** per piece (outer layers stay outside inner ones) and per-piece **additional collision thickness**.
      - *Engine side landed* (lane 2, 2026-12-15): `pieceContacts` in the drape request and live cloth, layer and thickness
        in cloth-on-cloth contact. Left: the Property Editor fields and saving them (lane 1).
- [ ] D4 **Fold angle and fold strength** per seam and internal line (exists in construction code: expose it); **fold
      arrangement** to fold collars, cuffs and pleats before simulating.
      - *Fold angle / strength, Turned, Variable* (Claude PA-T4, 2026-12-17): internal lines with `use: "fold"` become creases
        (`withLineFolds`, in `designGarment`); `SeamFold.taper` ("start" | "end") fades the angle to flat (`taperedFoldAngle`);
        CLO's 0–360° ↔ radians (`foldAngleOfDegrees`). Studio: seam type Turned / Fold angle in the sewing tool panel
        (`SeamTypeFields`), fold fields on fold lines (`FoldFields`). Left: fold arrangement; the neckband fold waits for the owner.
- [ ] D5 **Elastic / shirring** on an edge or internal line (ratio, strength): gathers in 3D. (Edges: engine + studio 883065c; internal lines wait for B4.)
- [x] D6 (studio 247f69a) **Shrinkage** weft / warp per piece (%).
      - *Engine side landed* (lane 2, 2026-12-15): `weftPct` / `warpPct` per piece in `pieceContacts`; left: the two fields.
- [ ] D7 **Pressure** per piece (padding, quilted look), **steam** (relax), **glue / bond** pieces flat together.
- [ ] D8 **Pins** (exist): pin strength, pins kept after Stop and saved; **tack** (cloth to cloth, cloth to avatar). (Tacks, pins kept and glue: engine + studio d7fa51f; tack markers in 3D left.)
- [ ] D9 **Move garment / pieces in 3D**: drag a piece, rotate it, "reset" a piece to its arranged place.
- [x] D10 (engine 95a22c0 in the old history; studio 4f31f87) **3D measuring**: circumference tape round garment or avatar at any height; garment length point to point.
      - *Engine side landed* (lane 2, 2026-12-15): `garmentGirthAt`, `bodyGirthAt` (m, at any height); left: the tape tool.
- [x] D11 (7a7e253) Display toggles: 3D pattern outlines, seams, stitches, internal lines, mesh, avatar, X-ray (garment see-through).
      3D Garment › Display submenu and an eye menu on the 3D toolbar, kept in browser storage (`useGarmentDisplay`); stitches and
      internal lines are greyed until those lines exist.

- [x] D12 (engine 2f426fd; studio 2ca77c4, 419a174) **Outfits**: several garments worn at once (shirt under jacket over jeans), each with its own pattern, fabric and
      layer, draped together (server and live cloth); add, remove and reorder garments in the Object Browser. Builds on D3.
      - *Engine side landed* (lane 2, 2026-12-15): `DrapeRequest.outfit` (innermost first), each garment draped over those
        inside it and kept outside them; live cloth over the outfit. Left: the Object Browser list and saving it (lane 1).

## Phase E — avatar

- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** E1 **Leg posing** (hips, knees) like the arm posing; collision follows the posed legs (check with trousers).
- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** E2 **Joint posing for the torso, neck and head** (X-ray joints), plus a **pose library** (A-pose, T-pose, walk, sit, hands
      on hips, crossed); save a pose.
- [ ] E7 **More bodies and size charts**: children (by age), plus-size and tall/petite figures; size charts for Mongolia,
      EU, US and Asia (cited sources in `docs/drafting/measurements.md`); pick a chart size or enter measurements.
- [ ] E3 **Avatar editor** (exists in part): every measurement with its tape drawn on the body; presets by size; save avatars.
- [ ] E4 **Fitting suit** (a tight base layer that smooths the avatar) and **skin offset** setting.
- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** E5 **Motion and keyframe animation**: a timeline; poses as keyframes; walk cycle; the cloth simulated frame by frame on
      the server with progress; playback and video export.
- [ ] E6 Shoes, hair, faces: drawn only (cloth never meets hair, as today); shoe height lifts the body.

## Phase F — materials

- [x] F1 (d106c08; 15 of 21 fabrics, the rest wait for sources) **Fabric library**: add knits (jersey, rib, fleece, scuba, interlock) and wovens (chiffon, georgette, wool suiting,
      canvas, corduroy, leather-like, linen, silk charmeuse, velvet, organza, tulle, lace, mesh, neoprene, faux fur, suede,
      denim light and heavy, quilted / puffer), each with physical data from a cited source; each drapes visibly differently
      (a drape test per fabric).
- [x] F8 (d7a3ad6; fur and quilting wait for sources) **Looks that need more than a texture**: see-through fabrics (chiffon, organza, tulle, lace, mesh: opacity and the
      body showing through), pile (velvet, corduroy, faux fur: sheen that changes with the viewing angle, fur strands),
      quilting (stitched channels with puffed fill, linked to D7 pressure). Render only; the drape stays physical.
- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** F2 **Fabric look** (Phase 0) plus **normal / displacement map from the weave or a print**, **colour / texture upload**.
- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** F3 **Colourways**: several fabric-and-colour sets per garment; switch; thumbnail per colourway; in project and tech pack.
- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** F4 **Graphics / logos / prints**: upload an image, place, scale, rotate and repeat it on a piece in 2D; seen on the cloth.
- [ ] F5 **Seamless blocking**: two fabrics inside one piece without a seam (a region on the piece).
- [x] F6 (cb8ece3) **Fabric physical presets and the Fabric Kit idea**: enter test results (bending length, stretch, weight) to make a
      fabric; save custom fabrics.
- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** F7 **Knit swatch editor** (CLO 2025.2) — only after F1–F6: stitch type and yarn thickness drive the knit texture.

## Phase G — trims and details

- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** G1 **Buttons and buttonholes**: place on pieces, link button to hole, buttoned in 3D (held to each other).
- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** G2 **Zipper** along two edges: puller, tape, open / closed.
- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** G3 (built in e575493, removed 2026-12-18) **Topstitch**: single, double, triple, stitch length, thread colour and thickness, distance from edge; on seams and lines.
- [ ] G4 **Puckering** along a seam (intensity); **seam taping**, **binding** and **piping** along an edge.
- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** G5 **Trims (3D objects)**: place a simple trim (label, rivet, eyelet) on the cloth; it moves with the cloth.

## Phase H — fit analysis

- [x] H1 (engine d22504b; studio d7d5db3) **Strain map** (stretch in any direction) and **stress / pressure map**, CLO-style bands and legend. Keep
      `clothTightness` as it is (read docs/handoff-3d.md); add new maps next to it.
      - *Engine side landed* (lane 2, 2026-12-15): `clothStrainStress` (strain any way, stress N/m; statics along the grain),
        `ClothFit.strain` / `.stress`, `FIT_MAP_SCALES`. Left: the picker and banded key (lane 1).
- [ ] H2 **Fit map** (tight / loose / ok), **contact points** shown as dots.
- [x] H3 (studio 22ff60c, e4f93b6; engine 95a22c0) **Ease table**: garment minus body at bust, waist, hip, etc.
      - *Engine side landed* (lane 2, 2026-12-15): `easeTable(parts, mannequin)` (bust, waist, hip); left: the table on screen.

## Phase I — render, animation output, export

- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** I1 **Render**: high-quality still (2K / 4K, soft shadows, no UI, transparent background option), lights presets,
      camera views; download PNG.
- [~] **CUT 2026-12-18 (goal: a pattern to cut and sew; see CLAUDE.md), do not build.** I2 **Turntable / animation video** with length and quality options.
- [x] I3 (engine 5423377; studio 3e2d91e) **Export**: DXF (AAMA/ASTM) with allowances and notches, OBJ and GLB of the draped garment (GLB exists),
      pattern PDF (exists in part).
      - *Engine side landed* (lane 2, 2026-12-15): `patternDxf` / `readPatternDxf` (AAMA / ASTM layers), `garmentObj` +
        `garmentMtl`. Left: the menu commands (lane 1), graded sizes.
- [ ] I4 **Tech pack** (PDF): flats from the pattern, POM table, BOM (fabrics, trims, yardage), colourways, sewing notes.
- [x] I5 (engine f0069a9; studio ad50201) **Marker / nesting** for cutting: pieces laid on the fabric width, efficiency %, shrinkage allowance.
      - *Engine side landed* (lane 2, 2026-12-15): `layMarker` (single ply, pairs mirrored, folds opened, grain, nap,
        shrinkage, efficiency) and `MarkerSheet`. Left: the marker window (lane 1).

## Phase L — garment and parts library

Today only four garments are drafted (`GarmentKind`: tee, dress, skirt, pants). CLO users make anything; here every garment is
**drafted from measurements by a written method** and fully sewable.

**Source rule (CLAUDE.md):** drafting comes only from `docs/drafting/` (Aldrich and the other books listed in its README,
the owner's Mongolian textbooks), restated step by step with page references and `VERIFY` / `TODO(pattern-maker)` markers.
Never invent drafting maths. If a garment's method is not yet written in `docs/drafting/` and its source is not available to
the session, **skip that garment, add it to "Sources needed" in your log, and go on with the next**; the owner will provide
photos of the book pages. Build each garment in new files (`src/lib/pattern/<garment>/…`); touching `GarmentKind`,
`draftPattern` and `PIECE_IDS` is the shared part: note it under "Shared types changed".

- [ ] L1 **Parts library** on any garment, mix and match: collars (shirt with stand, mandarin, Peter Pan, hood, lapel),
      sleeves (set-in exists; raglan, puff, bishop, cap, two-piece), pockets (patch, welt, side-seam), cuffs and bands,
      closures (buttons G1, zip G2, ties). A part knows the edges it joins and sews itself on.
- [ ] L2 **Shirt / blouse**: collar and stand, yoke, button placket, cuffs with plackets.
- [ ] L3 **Hoodie and sweatshirt** (knit): hood, kangaroo pocket, rib cuffs and hem.
- [ ] L4 **Jacket / blazer**: lapel and collar, two-piece sleeve, lining (a second layer), front closure.
- [ ] L5 **Coat** and **vest / waistcoat**; **puffer** with quilting (F8, D7).
- [ ] L6 **Jeans** (fly, back yoke, front and back pockets, waistband), **shorts**, **leggings** (also via B14 flatten).
- [ ] L7 **Polo**, **tank top**, **cardigan**.
- [ ] L8 **Jumpsuit** (bodice + trousers joined at the waist).
- [ ] L9 **Deel and terleg**: the method is in `docs/drafting/deel.md` (from the 9th and 11th grade textbooks; the Uran
      codebase had `src/lib/deel/`). Bring it back as a studio garment with its stand collar, overlapping front and sash.
      - *Drafting engine back* (lane 2, 2026-12-15, D-43): `src/lib/deel` and `tests/deel` (23 tests). Left: `GarmentKind` "deel"
        and its piece ids (lane 1's maps), then the 3D pieces restored from `ca6f131~1`, and the studio screen.
- Each garment: a drafting doc, a draft function with tests (SPEC-style invariants: seams that join have equal lengths,
  pieces close, ease within the method's range), a drape test that it dresses the avatar without cloth through cloth,
  a Library thumbnail (A4), and its pieces in yardage, print and DXF.

## Phase J — physics (largest gap; read clo3d-gap.md §1 and the report)

Each step: scorecard green, `npm run shots` before and after (app running), every image looked at, report better AND worse.

- [x] J1 (2bd0b1a; full set 465/465 with the outfit test, solver session 2026-12-16) Armpit self-contact, then switch on the
      multi-pass stretch fix.
- [ ] J2 Finer sleeves and cuffs once J1 holds.
- [ ] J3 Buckling (softer bending once a fold starts): sharper creases. (Property Editor field: eedf5d3)
- [ ] J4 Static and kinetic friction per fabric and for the avatar. (Property Editor and Avatar fields: eedf5d3)
- [ ] J5 GPU or faster solver path for the live cloth (WebGPU where available; fall back to the worker).
- [ ] J6 Study a global / implicit solve for long hanging cloth only after J1–J4.

## Later, optional (only after phases A–J)

- [ ] K1 **AI rough first draft from a photo**: a research garment model (ChatGarment, AIpparel, Sewformer; they output
      sewing patterns, often as GarmentCode) run on a rented GPU, behind a button marked experimental. Its output always
      becomes editable pieces that the user corrects with the 2D tools; it never replaces drafting from measurements.
      Check each model's licence before use. General image-to-3D mesh models (TRELLIS, Hunyuan3D, Meshy) are not
      useful here: they make one closed shell with no pieces, seams or true size.
      Researched 2026-12-16 (`docs/research/k1-photo-draft.md`): no GPU; do it the training-free NGL-Prompter way inside
      the P1/P3 reader (wider vocabulary, several garments per photo). ChatGarment (Apache-2.0) is the only fallback.

## Stop and ask the owner only when

- a scorecard check would have to change, or cloth gets visibly worse and cannot be fixed;
- a feature needs a paid service, a key, a database or a new server;
- a large existing feature would be deleted or rewritten;
- anything would go anywhere but `origin clo-workflow`.
- a garment needs drafting pages nobody has written up yet (list it under "Sources needed" and carry on with other items).
