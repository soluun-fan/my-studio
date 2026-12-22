# Roadmap: every plan we're keeping

Owner decision (2026-12-02): **keep all plans.** Nothing below is dropped. Order follows SPEC §12 (build milestone
by milestone; M2b comes right after M2). `docs/SPEC.md` stays the source of truth; Phase B 3D still needs a SPEC change before it is built. Sources: SPEC §12, `docs/decisions.md`, `docs/research/clo3d.md`.

## Done

- **M0 — foundations:** schemas, Vitest + fast-check, i18n (mn/en), close and easy bodice blocks at true scale, block
  validation, `/dress` route.
- **M1 so far:** sleeveless waist-seam dress: waist shaping, ALD p.30 / half-circle / full-circle / gathered skirts,
  seam allowances and cut lines, closure (CB / side zip), SPEC §8 pattern checks, unsupported-design refusal,
  71 tests. Decisions D-1 … D-17 and all VERIFY readings accepted by the owner (muslin sign-off still due).
- **Pro-CAD workspace (all pages):** graphite theme (dark default, light option), Inter UI font, shared shell
  (menu bar, tool strip, window frames, panel sections, status bar). Dress studio: design panel, flat window,
  2D window with pan/zoom (wheel, drag, Space, F/0/+/−), layer bar (keys 1–7), object browser with visibility,
  property editor with edge lengths and seam partners, edge-hover partner highlight, right-click menu,
  resizable panels, status bar with live check counts. Tee studio and home moved onto the same shell.

## M1 — Engine v1 (in progress)

1. Set-in sleeve (ALD p.24): ✅ plain set-in sleeve and short/elbow/three-quarter/long lengths; puff sleeve still later.
2. Necklines: scoop, V, square, boat; facings for each.
3. Dart transfer and princess seams.
4. Notches on every seam pair. **Started:** side-seam notches (D-18) drawn on the cut line and checked as pairs;
   still to do: waist-seam, shoulder and sleeve balance notches.
5. Front buttons and extension.
6. One-piece dress (no waist seam).
7. Needs ALD p.79–130 in `docs/drafting/` first: A-line, six-gore, empire line, dropped waist, facings, linings.
8. Dart "V bulge" on the cut line (trueing rule 4, D-17 follow-up).
9. Property tests across the full matrix × 8 profiles; muslins of the block set sewn and signed off.

## M2 — Studio v1

- Template entry, measurement profiles (user's own body, not only the ALD demo).
- **Flat tab:** front and back technical drawing from the spec (today's sketch is a first step).
- Pattern tab: hover an edge → its partner seam lights up; seam mismatch drawn red with the mm difference.
- Inspector for the selected piece or edge: lengths, seam pair, allowance (CLO's property editor, simplified).
- Design panel with chips **and sliders** (lengths, ease); fabric presets with numbers hidden until Pro.
- Undo/redo, autosave, regenerate in under 300 ms.
- Keyboard shortcut per display layer.

## M3 — Print

Tiled A4/Letter and A0 PDFs with test squares and assembly marks; SVG export.

## M4 — Photo → spec + chat edits

Photo upload, analysing screen, review-design screen with confidence, refusal of unsupported designs, chat edits
with a diff preview, eval set and CI gate (≥ 85 % per-field accuracy; ≥ 90 % correct refusals).

Studio (tee, dress, skirt, trousers): photo → measured spec → pattern + 3D is specified step by step in
`docs/photo-to-3d.md` (phases P0–P5, owner decisions in its §15).

Studio styles (D-81, 2026-12-23): skirt half/full circle and gathered, flared trouser leg, three-quarter dress sleeve and the
dress's full circle are done. Next by photo count: pleated skirts (transcribe ALD's pleat pages first), puff/cap dress sleeves
(ALD p.54), empire waist (ALD p.120 ref. 8), wrap dress/skirt, jeans with fly and pockets (ALD p.107).

Every garment type a photo shows (D-93, 2026-12-23) opens as the nearest drafted garment. Drafts that would make them as
themselves, each from a book page already transcribed: a woven button-down **shirt** (ALD p.140–141 block, sleeve and cuff,
p.72–73 shirt collar: `docs/drafting/shirt-block.md`; now made as the casual jacket with a shirt collar); a **sleeveless** tee
and jacket for tank tops and vests (the dress's bound armhole, D-57/D-67, on the tee and the overgarment block; needs its own
drape test); the **classic coat** block (ALD p.22, `jacket-coat-blocks.md`; now the casual jacket up to 95 cm); a **jumpsuit**
cut and sewn in one (ALDM ch.4 ref. 5, `mens-casual.md`; on the women's blocks a recorded decision is needed; now a tee with
trousers of its cloth under it) and **overalls'** bib and straps; a hoodie's **kangaroo pocket** (ALD p.154, `jersey-blocks.md`);
a **poncho or cape** cut as one (not in the books we hold: TODO(pattern-maker); now a cape collar on a tee).

## M5 — Pro mode

Construction lines and points, point/curve editing, dart rotation, slash-and-spread, overrides that survive
measurement changes; right-click context menu on pieces and edges.

## M6 — Cut & Sew

Layout tab: pieces on fabric 110 / 140 / 150 cm, folded or open, length needed and utilisation (CLO's print-layout
idea); cut list; sewing steps from the seam graph with highlighted diagrams; progress tracking.

## M7 — Accounts & polish

Auth, dashboard, clients, revision history, mobile passes (bottom sheets), Mongolian glossary review, onboarding.

## M2b — 3D fit preview (added to SPEC §4.9 / §12, 2026-12-02)

- **Phase A = M2b, fit preview (deterministic, low risk):** reuse the tee studio's approach. Each piece becomes a grid
  over its 2D outline, with a flat and a sewn shape and an "explode" slider between them. Pieces are placed and sewn
  automatically from piece IDs and `SeamPair`s. Adds piece colours, seam threads, and an **ease map** (garment minus
  body per zone, legend in cm, tap to read). Label it a preview: no drape folds.
- **Phase B, real drape (research, still out of v1 scope):** WebGPU position-based cloth solver, mesh at a chosen particle distance, sewing
  constraints from `SeamPair`s, fabric presets for light / medium / heavy (stretch, shear, bending, buckling),
  then strain and fit maps. Only after the dress family passes physical muslin tests (SPEC §14).

## Tee studio — real drape (added 2026-12-04)

Replace the sewn-tube cage with a CLO-style drape: flat pieces meshed at a particle distance with flat rest lengths,
arranged around the body, sewn by seam constraints, XPBD with substeps, body distance field, self-collision, then an
Anny-based avatar. Steps R0 (CPU/GPU spike) → R1 (sewn tee) → R2 (self-collision, anisotropy, bending) → R3 (avatar) →
R4 (speed, fit maps) → R5 (dress studio, needs a SPEC change). Full research and plan: `docs/research/garment-simulation.md`.

- **R0/R1 landed (2026-12-04):** CPU XPBD drape replaces the cage (`src/lib/drape/`). Flat rest lengths, welded seams,
  sewing ramp, dihedral bending from the presets, normal-direction collision with Coulomb friction, rib neckband
  softer than the body, top-down strain limit with shock propagation (cloth no longer sags like elastic). Tests in
  `tests/drape/`. Known limits: the ellipse form is a single ring at the shoulder yoke, so the yoke stretches up to
  ~20% until the avatar (R3); the front rides up over the bust (pattern lengths are flat). Still to do: R2 onward.
- **Fabric realism (2026-12-05):** strain-based triangles (weft/warp/shear), soft compression, KES-based stiffness and
  bending per fabric, tethers against sag, grain-aligned mesh, seam allowance plies, fold shading and fibre sheen.
  See `docs/research/garment-simulation.md` §7. Next: Web Worker so 5–10 mm particle distance is affordable.
- **Front no longer bows forward (2026-12-05):** tethers now start from the arranged path length, not the straight
  line through the chest, which had jerked the falling front up into a bow 7 cm ahead of the bust. Bending recalibrated
  on the cantilever test (BEND_SCALE 1.9); outline slivers dropped. Status bar checks: neckband 85–90% of the
  neckline, front/back seams match. Threads lift along the cloth normal; neutral lights. Wovens still tent over the bust
  (no dart): real, and the case for a bust dart option. Later: contact shading where cloth meets the form (CLO-style
  "buckling stiffness" was tried and did not help here).

- **No painted shading (2026-12-07):** fold shading is gone (its crease marks stayed on pieces laid flat); folds are shaded by
  the lights only, and pieces laid flat receive no shadows.
- **Drape moved to the server (2026-12-07):** worker threads drape the tee and remember it; the page only draws the
  finished garment (no boxy tube while it settles, no freeze when a fabric is chosen). Solver about a third faster with
  bit-identical results. Next for speed: a new size still takes 4–7 s (WebAssembly or GPU solver). Fabrics, colours and
  size limits are still constants in code: move them to a database once one is chosen.

- **R3 avatar started (2026-12-06):** body and garment become separate (size chart or custom body; garment drafted for
  its own size), realistic CC0 MakeHuman body fitted to measurements, professional dress form derived from it, distance
  field collision. Baked body files in `public/body/` (`scripts/body/bakeBody.mjs`), loader and tape measure in
  `src/lib/body/`. Research and decisions still open: `docs/research/body-and-dress-form.md`.
- **Avatar editor (2026-12-14, D-42):** the Avatar tab edits the body apart from the garment, as CLO's: height, girths and
  seven detail measurements in cm, each "Usual" until set; the Size tab is the garment's own. Next (agreed order): tape
  lines on the avatar for the measurement being edited; size-chart presets (XS–XXL) and saved avatars by name; keep the
  drape when the avatar changes instead of sewing again. Later: underbust/cup (needs a crease the tape can find).

## Deel (traditional women's deel, added 2026-12-08, removed 2026-12-13)

**Removed from the studio on 2026-12-13 (owner).** Its engine, 3D pieces, studio screen, texts and tests are gone; the drafting
source (`docs/drafting/deel.md`) and the generic engine abilities below stay. The history is in git (commit 8fc57ff and before).

Drafted from the OYU video (`docs/drafting/deel.md`, `src/lib/deel/`), shown in `/studio?garment=deel` (garment picker → Дээл).

- **2D in the studio (2026-12-08):** quarter block and stand collar, checks, SVG downloads; the separate `/deel` page is gone.
- **3D started (2026-12-08, CLO plan stage 6):** `deelDesign` puts back, outer front over inner front, cut-in-one sleeves and the
  stand collar through the shared garment engine. New engine abilities, all opt-in: fold seams (`isFold`), layers
  (`Placement.layer`), crosswise placement round an arm (`isCrosswise`), marks a seam can sew to (`GarmentPiece.marks`).
  Assembly choices D-29…D-32 wait for a pattern-maker. Not yet: sash (бүс), cuffs, slits, seam allowance (none in the source),
  sewing steps, a coarser particle spacing if the drape is too slow.

## Deel accuracy against its sources (D-92, 2026-12-23)

The draft matches DT9 p.25 and DT11 p.97 line by line (`docs/drafting/deel.md`); the studio pattern now marks the энгэр and back neck.
Open, each needing the owner or a pattern maker:
- Side slits (оноо) 30–40 cm from the hem (DT11 p.98 Fig. 2.1.2): an option on the side seam, its facing and sewing step, drape-tested.
- The inner front (дотоод энгэр) as its own cut piece and a cutting layout for the body cut in four (DT11 p.108–109): today the
  sheet shows one quarter with the opening marked, not which layer is cut where.
- Allowances on bound edges: hem 3 cm and sleeve end 2 cm are added, yet those edges are bound (DT11 p.110) and faced (DT9 p.27).
- The knot places' crosses are drawn as guides captioned "fold line"; give them their own caption.
- С3 sleeve room (owner's chart) defaults to 4 cm: confirm it should stay on by default.
- No sewing steps for the deel yet (DT9 p.30–31, DT11 p.112 give the order).

## Other ideas kept for later

- Tee studio: adopt the dress studio's layer switches, piece colours and stats strip.
- Ease map on the 2D flat as well as in 3D.

## Garment engine — Stage 3 (2026-12-08)

- Internal sewn darts retain their cloth; fold lines carry signed bending targets; unequal seam lengths gather evenly.
- Stayed bands hold fullness. The off-shoulder ruffle study at `/studio?construction=ruffle` uses six real pieces and four darts.
- Corrected the slipped neckline, closed internal seams after body contact, and resolved band stretching on the wearer.
- Restored the eight deleted dress test files and two fixtures unchanged. Added stronger ruffle acceptance checks and collision-grid failure tests.
- Browser regression matrix and validation details: `handoff-3d.md`. Known Stage 1 failures remain a release gate.
- This does not complete live simulation, layers, fine cloth, fit maps, posing controls or deel research.

## Garment engine — live cloth and tightness map (2026-12-08)

- Simulate button: the garment is sewn, falls and can be dragged in the browser, with the server's solver on a coarser mesh.
- Tightness map: where the cloth is stretched round the body, on finished and live cloth.
- Cloth hangs at its true length and falls into folds; studio light that turns with the viewer; shade in folds worked out from depth.
- Done 2026-12-09: edge-against-edge contact (satin trousers, short sleeves with crossed arms, live cloth).
- Done 2026-12-09: the look of the studio (true colours, framing, seams and hems in relief, cloth edges, seven patterns, own colour, smooth dress form).
- Done 2026-12-09: hems no longer look turned up, the form's arms fill a short sleeve, no repeating grid in linen, wool and denim.
- Done 2026-12-09: mannequin looks (sculpted white, shop mannequin with egg head and stand, chrome, natural with face and hair); cloth surface unchanged.
- Done 2026-12-09: the finished drape is cut again at 10 mm (smaller folds, clean seams); why folds still crumple is in the handoff.
- Done 2026-12-09: bodies keep human proportions at every size (large sizes made by build, not torso targets; hip and waist read at their anatomical levels).
- Done 2026-12-09: 7.5 mm final cloth; bending checked against the exact cantilever at every mesh size (two bending passes on the fine cloth); silk on the bare torso no longer tangles.
- Done 2026-12-09: layers, a tee over trousers or a skirt (the garment underneath draped first and met as still cloth).
- Done 2026-12-09: poses: A-pose and walking (legs posed by their skeleton, cloth sewn standing and the legs stride out under it).
- Done 2026-12-09: pattern edits on live cloth (a change starts from the hanging cloth), fit maps (stretch, fabric limit, pressure, click to read), colourways, body height, export (picture, turntable film, .glb).
- Done 2026-12-10: upper-arm girth for a whole body; one Save menu (picture, turntable, .glb).
- Done 2026-12-10: no more grid of dots on the cloth (steady soft shadows, smoothed fabric mip levels). Found: cloth hangs 3–5% too long (one solver pass a substep); the cure pulls the slim tee into the armpit, which comes first (handoff, "Dots on the cloth…").
- Next: speed (GPU solver: the XPBD step in WebGPU, checked against the CPU solver result for result), neck girth (needs landmarks; also the heavy-body collar), a catwalk. Waiting for a decision: the cutting layout turns knit bands and sleeves 90° against their grainline. Waiting for a drafting source: pockets, buttons, zips, grading, wrapped fronts, a sash, the deel. Open: folds prefer the mesh's directions; long sleeves cross themselves in the crook of a bent elbow; cloth over-stretches lengthwise under its own weight (one grain pass a substep) and the armpit pinch that blocks the cure; trousers longer than the legs pile up and cross on the floor (handoff, "Live pattern edits…").
- Trousers pucker at the crotch on the female body: the drafted rise (26.5 cm) is about 8 cm shorter than that body. Needs a drafting source, not physics.
