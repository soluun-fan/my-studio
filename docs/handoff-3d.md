# Handoff: 3D garment engine (`/studio`), 2026-12-08

Branch `feat/garment-engine`. All checks pass on `feat/live-cloth` since 2026-12-09 (see "Edge contact"); sections below it keep older states. Delete this file once stage 1 is finished and `CLAUDE.md` is up to date.

## What the owner asked for

Follow CLO 3D's way of working and cloth behaviour, built by us (not its code, avatars, icons, names or screen design). The plan
is `docs/research/clo3d-plan.md`: six stages, each with a target frame. On 2026-12-08 the owner approved all of them: "i would
appreciate you finish all the steps in full go, since id agree and give you full authority".

## Where it stands

| Stage | State |
| --- | --- |
| 1. Any garment, one system | Browser checked; all tests pass |
| 2. Live engine in the browser | Built (see "Live cloth"); pattern edits still sew again from the start |
| 3. Darts, gathers, pleats, bands | Implemented construction study; stronger ruffle tests pass |
| 4. Layers and fine cloth | Edge contact and tangle recovery built; no layers, no finer final mesh |
| 5. Fit maps, posing by joints | Tightness map built; posing not started |
| 6. Deel | Not started; needs a trustworthy drafting source |

## How it works now (the drape and 3D-building parts of `CLAUDE.md` still describe the deleted tee-only code)

`src/lib/garment/`, the same code for tee, dress, skirt and trousers:
`designGarment` (pieces, seams and placement as data) → `cutGarment` (mesh) → `arrangePieces` (flat pieces wrapped round the body) →
`sewOnMannequin` (threads pull the seams shut, arms held out; trunk first, then sleeves; always in jersey, shared by all fabrics) →
`clothOf(..., true)` (seams welded) → `settleGarment` (arms move into their pose, cloth falls until 2 s) → `drapedParts` → `drapeGarment`.
Solver: `src/lib/drape/stepDrape.ts`. Service: `getDrapedGarment` → `drapeWorker`. Browser: `useDrapedGarment`.

Finished drapes (2026-12-22, branch `drape-warm`): memory (200 MB) → disk → drape. The disk keeps the exact JSON a fresh drape sends,
one file per `drapeKeyOf` (sha256), written whole (temporary file, then renamed), at most 1 GB, least recently used deleted first
(`DrapeDiskCache`, `storedDrapes`). Folder: `DRAPE_DISK_CACHE_DIR` (unset or empty: `.cache/drapes` in the project, production only;
`off`: none). Drapes of another Next build are never served (each build has its own folder, older ones cleared), so a deploy starts
empty even on a persistent disk; raise `DRAPE_CACHE_VERSION` as before when drape code changes what a request drapes to. Any disk
error is a miss and the garment is draped. On server start (`src/instrumentation.ts`, only with `DRAPE_WARM_UP=on`: off by default since a small Render host gave 502;
workers sized to memory, `DRAPE_WORKERS` sets the count) `warmDrapes` drapes ahead, one at a time and giving way to every visitor, what a fresh visit asks for
(`freshVisitRequests`: the first garment on the start mannequin `START_MANNEQUIN` in jersey, then the Library's garments and presets),
skipping those on disk. `tests/drape/drapeWarmUp.test.ts` checks its first key equals the browser's first request's.
Render: a web service's filesystem is ephemeral unless a persistent disk is attached (lost on every deploy and restart), so there the
disk cache lasts one instance's life: it only holds what memory's 200 MB drops. The warm-up is what makes a fresh deploy fast there;
with a persistent disk mounted and `DRAPE_DISK_CACHE_DIR` pointed at it, restarts of the same build are instant too.

## Checks on commit `2bd3155` (newer ones below)

Lint, typecheck and build pass. Tests: 232 of 235. Failing:
1. and 2. `scorecard.test.ts`, "cloth between hand and hip lies still" (female and male, hands on hips): 1.8 m/s, limit 0.5. **Caused by the
   last change** in `src/lib/cloth/pushOffBody.ts`: a point now leaves the body along the surface it lay on before the substep
   (`before`). That cured points jumping in the armpit (satin, silk, wool in `drape.test.ts`). Without it these two pass and those
   three fail. Not yet investigated: why it fails where cloth is pinched between hand and hip.
3. `garments.test.ts`, "pants in satin on a woman": 21 crossings, must be 0. They sit in the seat cleft. The default rise (26.5 cm) is
   short for that body (34 cm from waist to crotch).

Also changed last: `collideWithForm.ts` fades the arm's push in over 1 cm below the underarm (`PARTING`). It did not cure the jumping
by itself, so check whether it is still needed.

Other known faults: long sleeves with crossed arms tangle badly (350–650 crossings when last measured); long sleeves with hands on
hips about 30–180; short sleeves with crossed arms about 14–50; a denim tee on the female form had 2 in the last measurement.
One garment takes about 5–13 s; the old code took 4.4 s.

Tried and dropped, no need to repeat: a softer or eased push in `selfCollide`; `STEP` 0.001 or `UNTANGLE_EVERY` 6 in tangle recovery; more room
under the arm (`ARM_HANG` 37); fading the body's push where the distance field's slope is small.

## Next steps

1. Long sleeves at a bent elbow (see "Edge contact").
2. Possible speed-up, not built: stop early once the cloth is still (not on the bare torso, whose sleeve support thins until 1.8 s).
3. Run the app and look at all four garments: sewn, separated, close-up, trousers on the body. Compare trousers with the frames
   "Outfit 1–4 s". Then `npm run shots` before (commit `55413a8`) and after, and look at every image.
4. Bring `CLAUDE.md`, `docs/roadmap.md` and the plan's status up to date.
5. Finer cloth, pattern edits on live cloth, layers.

## Live cloth and tightness map (stage 2 and the first part of stage 5, branch `feat/live-cloth`, 2026-12-08)

- **Simulate** sews the garment on the mannequin while you watch (threads in one colour per seam), lets it fall and keeps it live: drag the
  cloth, change the fabric, turn the view. Runs in a browser worker on a 20 mm mesh at 1/360 s. Measured: about real time, starts in
  0.8–1.3 s. Longest page pauses: tee none, trousers 59 ms, dress 82 ms (aim: under 50).
- The browser gets the mannequin's surfaces from `mannequinWorker` and builds its distance fields with `dressingForm`, the same code as the server.
- `clearTriangles` (live only) keeps triangle middles off the body, which a coarse mesh would otherwise let through.
- The dress form's distance field now reaches below garments of `LONGEST_FORM_CM` or longer. So finished long dresses and skirts on the form
  changed slightly; the other finished garments compared are bit-identical to `591642f`.
- Live cloth still crosses itself in two of nine garments measured: crossed-arms tee 5 (was 18), satin trousers on the female body 20 (was 38).
  A substep takes 1.4–3.1 ms; real time needs 2.8, so those trousers run slightly slow.
- **Tightness map** (`clothTightness`): stretch across the grain only, 0–10%. Stretch along the grain is left out because it is mostly solver error.

### False stretch, folds and light (2026-12-08, evening)

The owner: physics and shadows of earlier versions were in part better. Side by side: 10–20 cm of spare cloth stood off the body like a hoop, 1–2 cm in folds.
- **Cause:** one solver pass per substep adds about `L·g·dt²/h²` of stretch: 2.9% in jersey, poplin, silk and wool alike on a 70 cm strip (15 mm, 1/720 s),
  where their own numbers give 0.00–0.22%. Bending, friction, damping, squashing and longer runs hardly changed the folds.
- **Cure:** ties (`drapeTethers`) as long as the cloth really hangs: `hangingLoad` (weight below ÷ width carrying it), `hangingLength` (stiffness in that
  direction), paths without zigzags (`flatShortcuts`). They take back a tenth of the excess each substep (`TIE_FIRMNESS`); taken back whole they fought the body at
  the armhole. Sleeves are not tied: they rest on the arm, and were pinched into a pleat.
- **Reference:** with substeps four times shorter and no ties the jersey tee hangs 78.5 cm above the floor, its front hem 11 12 14 19 18 13 11 cm forward from
  side to side. The first version of the ties gave 78.1 cm and 11 13 14 20 17 12 12.
- **Circling points** (`calmChatter`): the "fastest point" failures were two or three points in the armpit repeating the same three steps for ever. A point that
  only retraces its steps now takes shorter ones. Both hands-on-hips checks pass.
- Tried and dropped: carrying each triangle's tension to the next substep (blows up, or trembles when learned slowly).
- **Light:** `StudioLights` turns with the viewer, one raking main light; `DepthShading` adds shade in folds from the picture's depth (three.js `GTAOPass`), never
  on the cloth, and is off for pieces laid flat and the tightness map. Satin is rougher (0.22 → 0.4): its highlight was a hard line. 60 fps, live cloth included.

### The look of the studio (2026-12-09)

- **Colour:** `NeutralToneMapping` instead of the default filmic one, which greyed every dye; lights raised to match, so cloth shows its swatch's colour.
- **Framing:** the camera keeps its distance and zooms (`viewerCameraPose` returns a field of view) until the garment fills the picture, whatever its shape.
- **Seams, hems, edges:** `pieceTrim` gives every point its distance from and along the nearest seam and hem; `drawClothDetail` (shader) turns that into relief that
  only the light shows: seam groove, stitch rows, puckers, and on the inside the edges of allowance and hem. Free edges get a 1.8 mm lip (`clothGeometry`). Finished and live cloth alike.
- **Facets:** `roundedParts` splits each triangle in four on the cloth's curve, for drawing only. Simulated points stay put.
- **Patterns:** `printShareAt` draws them into the fabric tile yarn by yarn, so a repeat must divide 64 mm. They follow grain and drape. Saved with the design.
- **Form:** below the hips and up the neck it goes on as an even, soft column (`evenColumn`, `formBase`). The old stripes and ragged creases came from drawing the cut's uneven
  points on down, and from padding that stopped 1 cm below the hip. This is also the surface cloth falls on.
- **Waiting:** other fabrics are draped ahead one at a time; three at once made the garment a visitor waits for take two thirds longer.
- **Hems that looked turned up (owner, 2026-12-09), two causes:** the step of the hem's second ply was drawn on the face (now inside only); and the form's upper arms were
  full width for only 14.5 cm of a 20 cm sleeve, so its end stood 11–17° further out than the arm (male form). Arms now fill the sleeve (`UPPER_ARM` 0.8, flat end from
  `roundRim`): 2–4°. The arm ends show below the hems. Letting arms hang lower (`ARM_HANG` 27, 22) gains 2° at most: the arm meets the body.
  On the bare torso stiff sleeves (denim, linen, poplin) still stand out.
- **Men's sleeve opening:** 32.3 cm flat against a 35.3 cm arm on the default tee, so the tightness map shows red there, as it did on whole arms.
- **No grid in linen, wool, denim:** `evenTone` takes patches and streaks out of the 64 mm tile; `drawUnevenDye` puts streaks over the whole garment that do not repeat.
- Checks: `tests/garment/clothLook.test.ts`, `tests/garment/fabricRepeat.test.ts`, `tests/drape/sleeveHang.test.ts`.

### Finer cloth, tried and not kept (2026-12-09)

The finished drape was cut again at 10 and 7.5 mm (each fine point placed in the coarse flat triangle it lies in) and settled 0.4–0.5 s. No crossings; 10 mm for 0.3 s costs 3–5 s
more, 7.5 mm 12–18 s. Some tee folds got sharper, but armhole and neckband seams turned ragged, the silk dress clung between the legs and folds showed fine ripples.
Find out first why seams crumple on the finer mesh (not traced).

### Edge contact (stage 4, 2026-12-09)

- **Cause of the satin trousers' crossings (23 → 0):** contact was off for cloth within two mesh edges of itself, which is the strip beside the crotch seam, and
  edges were never tested against edges. Both had to change; either alone left 6–7.
- `settleContact`: three turns of cloth on cloth, then body, for the points just moved. Otherwise the body pushes a layer through and the next substep takes the
  wrong side for the right one (live trousers 20 → 0).
- `near` lists (`CellGrid`, `listNearPoints`, `listNearEdges`): only particles that moved 4 mm are looked up again. Live cloth at rest is faster than before
  (1.8 ms a substep, was 2.2); the first half second of the fall is about twice as slow.
- **Wedged cloth** (`pushOffBody`, `canWedge`): between hand and hip the push went three ways in turn. A point that cannot be cleared stays, unless pulled over 5 mm in
  a substep (`SLIPS`; 4 and 6 mm give the same). Without that limit the live ruffle sleeves were drawn into spikes; while sewing it kept seams open, so it is off there.
- `startFirmContact`: edges and turns start once the cloth is free of crossings. The live ruffle top leaves the sewing tangled, and firm contact locked its sleeves bunched.
- Crossings, finished: jersey tee with crossed arms 10 → 0, satin tee on the woman with crossed arms 59 → 0. Live: nine of nine garments 0.
- **Still open:** long sleeves with crossed arms (man, jersey 27 → 23): each sleeve tangles in the crook of its own elbow at 0.4–0.6 s. Bending the arms more slowly
  (1.2 s) did not help. The live ruffle top still has about 500 crossings inside its gathers, as before. Trousers pucker at the crotch: see the roadmap.
- The owner agreed (2026-12-09) that "falls straight from the bust" looks across the front hem. The old fault would fail it: 3.4 and 3.8 cm against limits of 2.5 and 2.
- Tried and dropped: a smaller least step in `calmChatter`; no contact round tangled points.

Lint, typecheck and build pass; all 273 tests pass. 63 tee views, ten other views, live tee, dress, trousers and the ruffle top looked at.

### Checks on the version before edge contact (2026-12-08)

Lint, typecheck and build pass. Tests: 259 of 261. Failing:
1. `drape.test.ts`, "falls straight from the bust": the jersey tee's centre front hem is 18.6 cm forward, limit 15.4. A fold's crest lies there; the accurate reference
   has it too. **The owner must decide** whether the check should look at the whole front hem instead of its middle point.
2. `garments.test.ts`, "pants in satin on a woman": 19 crossings (was 21), must be 0. They arise 0.2–0.4 s into the fall, at the fork. Needs edge-against-edge contact (stage 4).
63 tee views, ten other views, all view modes and the ruffle study looked at. Worse: satin gleams less on the woman's body.

## Findings, stage 1a session (2026-12-08): the 3 failing tests, traced, nothing fixed yet

Traced with a copy of `stepDrape` that logged one point after each step. Code changes were all reverted: none proved its cause.

- **Hand and hip (female, worst point 906, 1.85 m/s):** not the arm's push (`projectLimbCollision` did nothing there). The point shuffles 4–5 mm
  *along* the surface every substep. `pushOffBody` moves it a fixed `depth` along the slope at `before`, which is tilted from the slope where it
  now is, so it does not land on the offset surface (distance afterwards 1.6–3.9 mm, not 5), and the stretch limit draws it back. A limit cycle.
- A swept push (find where the way from `before` to the new spot crosses the clearance, stop there, slide on along the surface, project out) removed
  it: **both hands-on-hips checks passed**. But it broke satin, silk, wool, poplin or denim "stays finite and comes to rest" (0.7–1.1 m/s, which fabrics
  varies) and made the satin trousers worse (47–52 crossings). Two or three extra projections for creases only moved which fabric fails.
- **Satin armpit (male form, point 2011, ~1.1 m/s):** stretch limit draws the point 3–4 mm in each substep, the body pushes it back: a period-3 cycle of
  about 1.5 mm. The cloth there is stretched tight across the arm/torso crease. The cause is probably that the sewn armhole is shorter than the
  body's path at the underarm, not the push-off. Not yet checked: `grainStrain` at that point.
- The "fastest point" checks are the maximum over 3651 points, so any one limit cycle decides them. Which fabric fails changes with every small edit:
  tuning `pushOffBody` further will not settle this. Next: measure strain at points 906 and 2011, and give contact points a rule that removes cycles
  (for example no stretch-limit pull against a point that the body is pushing back) and test that on all five groups together.

## The owner's working rules, beyond `CLAUDE.md`

- No undirected tuning: tie each change to a stage and a target frame.
- Check 3D changes in real app screenshots before reporting. Plain language.
- The owner normally runs commits and pushes: hand them over as one copy-paste block, without a Claude co-author line.
- The CLO frames (`docs/research/images/`, `clo3d-frames.md`) come from other people's videos and are kept out of git. They are only
  on the owner's computer. `clo3d-engine.md` there now has text; it supports this approach.
- The product goal is the deel and other Mongolian garments, so prefer general solutions to tee-only ones.
- The default mannequin is now the whole female body in the sculpted look (2026-12-09, after the owner asked for mannequins like real ones and like CLO's avatars).

## Finer final cloth and why our folds look wrong (2026-12-09)

- Every server drape is now cut again at 10 mm after the 15 mm fall and settles 0.4 s more (`refineDrape`, `carryOver`,
  `DRAPE_FINE_DISTANCE`). Cost: 4–7 s CPU. 7.5 mm costs 11–25 s, 5 mm 50–100 s (and 4 crossings on the silk dress).
- The earlier "ragged seams" on finer cloth were one missing step: the recut pieces were not wound alike (`faceOutward`), so
  hinges across seams read flat cloth as folded 180° and folded it. Folded seam hinges 208 → 0 (`tests/garment/refineDrape.test.ts`).
- What the owner disliked: crumpled, mottled patches (bust to side waist, upper back, front hip) instead of a few smooth
  folds. Ruled out by measurement or A/B pictures, do not repeat: fabric numbers (half the bending, a quarter of the shear,
  less damping, 6 s instead of 2 s: same shape), soft shading and uneven dye (patches stay), body grid 10 → 5 mm, a fixed
  1 cm seam allowance (no smoother, more crossings), friction (lower friction afterwards does not relax them), compression
  stiffness 50× → 1× (small change), slower sewing and arm lowering (all end at the same ~300 sharp creases on 15 mm cloth).
- So the creases are where this cloth comes to rest, and they are smaller than 15 mm cloth can draw ("aliased" wrinkling, as
  the cloth-simulation literature warns). 10 mm helps visibly; the next steps are 7.5 mm where time allows, and checking the
  bending calibration (`BEND_SCALE` 1.9 against the textbook 6) on folds rather than only on the cantilever.
- Pattern questions for the owner, not decided: the V-neck band is stretched to 85% all round (it bridges the hollow under
  the collarbones and stands up; sources say to stretch it less at the V, none gives numbers); slim ease is +6 cm, which for
  jersey is not really slim; the tee has no extra front length for a bust, so drag lines run from the bust to the side.

## Mannequin looks (2026-12-09)

- A whole body can be shown four ways (`MannequinLook`): **sculpted white** (the person's face and combed hair in one white finish, the
  default), **shop mannequin** (a smooth egg head on a tapered neck, on a steel plate and rod), **chrome**, and **natural** (skin, eyes,
  brows and lips drawn by the shader, dark hair). The pills appear under "Whole body" only; a dress form stays linen.
- Heads are only drawn. Cloth falls on exactly the same surface as before: all 36 form/body × gender × display × pose surfaces hash
  bit-identical to `3d2d95b`. Switching looks never drapes again (`look` is not part of `MannequinSettings`).
- How: `drawnHeads` keeps the body's face from before it was smoothed (it fades in over 15 mm above the neck cut), lowers the lids
  (`relaxEyelids`), and builds the egg (`eggHead`). The browser rounds the face with Loop subdivision and combs hair over it
  (`headHair`: one shell whose strands end exactly on the hairline, `aboveHairline`). Skin under the hair is not drawn.
- No polygon offset anywhere: the ambient shading reads depth, and slope-scaled offsets showed up as specks on edges. The head is
  lifted 0.6 mm off the neck where they overlap instead (`liftNeck`).
- Checks: `tests/body/drawnHeads.test.ts` (no gap at the neck, eyes open but not startled, hair on the skull with a clean line,
  the egg's neck ends inside it, forms have no head).
- The "drape worker is stuck" error came from the Mac sleeping: the 2-minute limit was clock time. It now counts only time awake
  (`DrapeWorkerPool`, tested).
- Not done: skin tones, poses by joint, hair choices, faces that change with the measurements beyond the body model's own.

## Live pattern edits, fit maps, colourways, body height, export (2026-12-09)

Items 4–8 of the CLO plan. Tests: `tests/garment/patternEdits.test.ts`, `tests/drape/fitMaps.test.ts`,
`tests/garment/colourways.test.ts`, `tests/garment/bodyHeight.test.ts`.

- **Pattern edits on live cloth** (`carryCloth`, `LiveCloth.fallFrom`): with Simulate on, a change to the same garment starts from
  the cloth as it hangs instead of being sewn again. Each new point is mapped onto the old piece: across by share of its width, down by
  true distance from the end the piece hangs by (the end higher in 3D), then falls for 1 s. Anchoring at the wrong end gave 152
  crossings on a sleeve +10 cm; by share of length, 15; by the hanging end, 0. Another garment kind is sewn from the start.
- **Fit maps** (`grainStretch`, `contactPressure`, `clothPressure`): stretch, share of the fabric's lock-up stretch, and pressure.
  Summed body pushes gave only ~25% of a tee's weight: the solver is not momentum-conserving (tethers and Provot limits move one
  end of a pair). So pressure is the membrane law, p = Σ T·κ per grain, checked on a tube within 5% of k·s/R. A click on the cloth
  reads all three. Measured on the regular tee: pressure p90 97 Pa; slim (chest −8) p90 253 Pa, max 760 Pa.
  **Open, seen on the limit map:** jersey hangs at 1.3% lengthwise stretch at the median and 5.8% at p90 (72% of its 8% limit),
  more than real jersey stretches under its own weight; past the limit at the shoulders (to 2.7× on the slim tee). The map shows
  the solver as it is; not tuned.
- **Colourways**: up to six per design, kept by autosave (older saves open with one). Colour never changes the drape, so switching
  is instant. Pockets, buttons, zips need a size and placement on the pattern: waiting for a drafting source.
- **Body height** (`MannequinSettings.height`, whole body only, 150–195 cm): `fitFigure` fits the height, keeps the neck point
  where garments are placed and moves the feet; `Mannequin.floorY` is where cloth lies on the floor (0 unless a height is set).
  Found on the way: three caches (`clothFormOf`, `getMannequin`, `getDrapedGarment`) left height out of their keys; the cloth floor
  was fixed at y = 0, so trousers on a 195 cm body piled up 23 cm above the feet (27 crossings); the collision field assumed the
  waist 42 cm below the neck and is now lowered by however much lower the real waist is (0 for the usual bodies).
  **Open:** trousers longer than the legs pile up on any floor and cross themselves (usual woman, 110 cm: 192 crossings; this is
  why the 150 cm test cuts them to 85 cm).
- **Upper-arm girth** (2026-12-10, `measureUpperArm`, `MannequinSettings.upperArm`, 22–46 cm): measured square to the bone half
  way to the elbow (ISO 8559-1); the fitter drives MakeHuman's `arms/measure-upperarm-circ` to it (it never counts as a body out of
  range). Usual bodies measure 28 cm (woman) and 31 cm (man), as ANSUR II. The three caches now key on all mannequin settings.
- **Neck girth: not added.** Three tapes were tried. Level through the neck base: right on usual bodies (38 / 40 cm) but it runs
  into the raised shoulders of large ones (60–100 cm). The mesh's own neck/torso seam, wrapped taut: 34 cm (woman) and 44 cm (man),
  so the seam is not at the same place on the two models. It needs landmarks (cervicale, side neck points, jugular notch) and a
  check against pictures. Found on the way, the cause of the collar sitting high on the heaviest bodies: from 80 to 110 cm bust the
  body's neck never changes, and past the model's build range it jumps (seam tape 52–67 cm): heavy bodies get very thick necks.
- Not done: a catwalk (a walking body under live cloth needs the collision fields to move every frame).
- **Export**: a picture of the view (.png, transparent background, `PictureFrame` reads the canvas in the frame it is drawn), a
  turntable film (6 s, WebM or MP4, `Turntable`), and the draped garment as .glb (pieces named, metres, colour, uv). Not done:
  a cutting-layout drawing (`packOnFoldedFabric` gives a length, not placements) and grading (needs grade rules from a source).
- **Speed (GPU solver)**: not started. It is a port of the whole XPBD step to WebGPU; see the roadmap.

## Poses: A-pose and walking; long sleeves at a bent elbow still open (2026-12-09)

- **New poses** (`MannequinPose`): `a_pose` (arms 45° out) and `walking` (whole body only). `posedArm` now has one hanging-arm
  rule (`hangingOf`): out from straight down, swung forward or back, forearm bent; relaxed is unchanged.
- **Walking legs** (`strideLegs`): the thigh, calf, foot and toe bones turn by linear blend skinning, as `poseArm` does for the arms.
  The hips stay where they were, so garments fit the same and the feet end up about 2.5–3 cm off the old floor. The viewer
  raises the floor and its shadow to the lowest foot, for the walking pose only. The stride angles (`STRIDE`) were chosen so that
  both feet meet one floor on both default bodies (within 5 mm).
- **Cloth on walking legs:** garments are laid out and sewn on the standing body (`DressingForm.standing`). While the arms move
  into the pose (0–0.8 s), the legs stride out in six steps (`DressingForm.stride`): armless trunk fields, each point a share of
  the way from standing to striding. Laying trousers round the striding legs but sewing them on standing ones gave 48 crossings
  at the shins. 6 or 16 steps made no difference. The fields cost about 6 s on trousers.
- **No "arms down":** this body's thick upper arm meets the side of the chest at about 22° out (woman) or 18° (man). With the
  1.2 cm room for cloth it comes back to 26–30°, almost relaxed (32°). With no room, the tee crossed itself 34 times at the armpit.
- **Long sleeves at a bent elbow: not fixed.** Jersey, 58 cm sleeves, coarse cloth, the measurements before any change:
  - crossed arms: man 417, woman 62
  - hands on hips: man 23, woman 23
  
  Every crossing is a sleeve through itself in its own elbow crook, 6–9 cm from the elbow. At this bend the upper-arm and forearm
  capsules meet about 8 cm from the elbow. The crossings start at 0.4–0.5 s while the arms move, and more appear after 0.8 s on the
  arm's true surface. Tried and dropped (counts in the order above):
  - repeating the capsule push until clear: man, crossed 356
  - squeezing cloth in the crook out sideways along the hinge axis: 221, 82, 88, 31
  - leaving cloth in the crook unpushed: 283, 55, 62, 0
  - the sideways squeeze also on the true surface after 0.8 s: woman, hands on hips 157
  
  An early version with a bug seemed to give 0 for the man's crossed arms, but it broke the sleeves on the dress forms. The
  counts swing widely with small changes, so a cure must be shown on all four cases.
- **Still open, walking trousers on the woman:** the 7.5 mm cut has 5 crossings at the hem over the front foot. The coarse cut has 0,
  and so does the man's fine cut. A flatter front foot made it 27 on both bodies, so this hem is fragile; don't tune the stride angles to hide it.
- Tests: `tests/garment/poses.test.ts`. Coarse cut, female body: walking trousers, dress and tee, and an A-pose tee, each with 0
  crossings and at rest. Fine cut, measured: walking trousers, dress and tee and an
  A-pose tee on the man, and the walking dress on the woman, 0 crossings.

## Layers: a top over trousers or a skirt (stage 4, 2026-12-09)

- **How.** `DrapeRequest.under` names a garment worn underneath. `drapeGarment` drapes it first, on the mannequin it needs
  (`requestWearer`: trousers need legs, so both go on the whole body), and keeps it (`UNDER_REMEMBERED`). Its finished, welded
  cloth (`WornCloth`) is appended to the top's particles with no mass and no cloth constraints, only contact
  (`contact.triangles`, `contact.own`), during sewing and the fall. The same point/triangle and edge contact that keeps folds
  apart keeps the top outside it.
- **Cost.** Pairs of two worn points, and edges of worn cloth (edge contact and the tangle search), are skipped: the worn cloth is
  finer than the top's coarse cloth, so its points against the top's triangles and the top's points against its triangles catch
  every crossing. Tee over trousers: trousers 25 s, the tee over them 46 s (112 s before the skips; a tee alone about 20 s).
- **Result.** Jersey tee over denim trousers: 0 crossings anywhere, and near its hem the tee lies outside the trousers all round
  (`tests/garment/layers.test.ts`). Pictures of tee over trousers and over a skirt looked right front, side and back.
- **Screen.** "Underneath" in the 3D panel for tees: nothing, trousers (indigo denim) or a skirt (black wool, `UNDER_GARMENTS`).
  The camera frames both. The server's drape cache is keyed on it (it was not, so a skirt request got the trousers).
- **Not done.** Live cloth (Simulate) ignores the garment underneath; its size, cloth and colour are not editable; no tucked-in
  top, no third layer, no jacket or dress over. Wrapped fronts and a sash (the deel) are next.

## Bending on fine cloth and the 7.5 mm final cut (2026-12-09)

- **Cause found.** One constraint pass per substep cannot hold stiff bending on fine hinges: XPBD's lag adds compliance that grows
  about as 1/(edge length)⁴. Measured on Peirce's cantilever against the exact elastica (`tests/drape/elastica.ts`): a strip
  with a 2.5 cm bending length, overhang 5 cm, droops 41.5° by the book; 43.5° at 15 mm, 40.8° at 10 mm, 48° at 7.5 mm, 65°
  at 5 mm. A quarter of the substep brought 5 mm back to 39°, proving the cause. So the earlier 7.5 mm trial ("fine ripples")
  ran on cloth that bent too easily.
- **Fix.** The bending pass runs `DRAPE_FINE_BEND_PASSES` (2) times per substep on the fine cloth, carrying each hinge's
  multiplier between passes (true XPBD iterations); the coarse cloth keeps one pass and is bit-identical. 7.5 mm now droops 41.1°.
  `BEND_SCALE` 1.9 is right: at 15 and 10 mm the strips match the elastica within 1–3° at 2c and 6 cm overhang.
- **Speed.** Cloth never meets cloth within the contact reach (12 mm) of it along its surface: the untouchable neighbourhood
  now spans that many edges (1 on 15 mm cloth, as before; 2 on 7.5 mm). The fine cut went 17 → 11 s (jersey tee on the body),
  with no new crossings. A drape on the server now takes about 10 s in all.
- **Final cloth is 7.5 mm** (`DRAPE_FINE_DISTANCE`).
- **Bare torso fixed.** The fine cut started on the mannequin as `prepareFall` builds it, so on the bare torso the hands holding
  the sleeves open (gone by the end of the fall, `sleeveSupport`) came back at full size inside the fallen sleeves: silk tangled
  (829 crossings at 10 mm on the previous commit, unseen because it still finished; 1658 and over 90 s at 7.5 mm). `refineDrape`
  now uses the mannequin as the fall left it: 0 crossings, 10 s. Checked in `tests/garment/refineDrape.test.ts`.
- **Found, not fixed: folds prefer the mesh's directions.** The square lattice has fold lines at 0°, 90° and ±45° to the grain.
  A strip bent at 30° or 60° to the grain droops 63–66° instead of 75° (about twice as stiff); 15° and 45° are fine at 10 mm.
  Neither the in-plane stiffness (shear 400 → 4 N/m), nor the isometric bending model (Bergou et al. 2006) changes it: it is the
  mesh. The cure is a mesh with more directions (irregular triangles, as CLO), weighed against the clean vertical folds the
  square lattice was chosen for.

## Body proportions across sizes (2026-12-09)

- Problem: larger measurements gave a pregnant-looking torso on thin arms, neck and legs, hips that shrank under the
  belly, and bodies that missed the size asked for by up to 35 cm (women from about 116/104/116, men from 130/120/130).
- Causes, measured: (1) `fitBody` held muscle at 0.5, where MakeHuman's weight control only reaches about 91/71/103
  (women), so the rest was made by torso-only measurement targets at twice their range plus the belly target; (2) the
  tape took the hip as the fullest girth between crotch and waist, which on a round body is the belly, so the fit
  shrank the real hips; (3) on a heavy man the narrowest girth jumped 11 cm up under the bust.
- Fixes: the old fit runs first. If it runs out of range (all the weight, the belly, or a target at its limit), the
  body is fitted again with overall size along one path (`buildAt`): weight to 1 at average muscle, then softening to
  the least muscle, then weight on to 1.6. Size is solved before any local target. Hip and waist are searched near
  anatomical levels placed by the skeleton (`anatomicalLevels`; hip ±5 cm, waist ±6 cm, about the rib-to-pelvis span).
- Ordinary bodies are untouched: the default mannequins hash bit-identical to before. Tried first and dropped: fitting
  muscle and weight to all three girths (a woman with a large bust over a small waist became a bodybuilder with shelf
  shoulders, and 3–6 mm changes to the default bodies broke sleeve, crossed-arm and live satin checks).
- Result: every size the dialog allows is reached within 2 cm, round figures included; neck, arms and thighs grow with
  the torso. Checks: `tests/body/bodyProportions.test.ts` (all fail on the old fit).
- Not done: height is still fixed by the viewer (`fitFigure`), not asked. Bodies just past the old fit's range jump a
  little when the refit takes over. Extreme mixes (150 chest over an 82 waist) still use targets at their limits.
- Seen, not fixed: on the largest bodies (150 chest) the tee's collar sits high on the thick, short neck, near the
  chin. `fitFigure` places the garment by the drafted neck width, which is narrower than a heavy person's neck.

## Stage 3 continuation (2026-12-08)

- Ruffle preview: `/studio?construction=ruffle`, also linked in the studio header and Style panel (English/Mongolian).
- Fixed the neckline below the bust by raising the bodice top and measuring the band circumference on the wearer.
- Removed the experimental contact-point mass locking: it made stretch constraints incompatible and exploded ruffle
  vertices to kilometres within four substeps. Spatial hashing now fails promptly on invalid geometry instead of hanging.
- Consolidated internal stitch closure; pinned points remain pinned. Darts retain their material and close after contact.
- Added `solveBandContact`: alternate stay-length and body-contact projections. Both band edges must retain their length
  within 2% on the wearer. A narrow 15 mm stay supports the real 2:1 gathered strip; no finished geometry is reshaped.
- Restored all ten deleted files under `tests/dress/` byte-for-byte from HEAD. No existing assertion was weakened.
- Lint/typecheck pass. Final focused construction/grid run: 11 passed (4 files).
- Final full run (`npm test -- --maxWorkers=2`): 243 passed, 3 failed, 27 files, 287.27 s.
  Failures exactly match the pre-Stage-3 baseline: hands-on-hips fastest point male 1.8742639323110133 m/s,
  female 1.817967130618413 m/s (limit 0.5), and 21 female satin-trouser crossings (limit 0). No new regression.
- Tee matrix: 63 before/after views, all inspected in contact sheets; no visible regression. See `shots/stage3-before/`
  and `shots/stage3-after/`. All 40 male/female tee/dress/skirt/trouser views were also inspected against before captures: no visible regression.
  Final captures: `shots/stage3-garments-after/`, `shots/stage3-ruffle-final/`, `shots/stage3-ruffle-mn/`; browser errors empty.
  The final band edges measure +1.02% and +0.04% relative to cut length. Fine folds and fit validation remain limitations.
- Default Turbopack build is blocked by the environment refusing a local worker port; `npm run build -- --webpack` passes.

Limits: fixed female/default-size construction study; not fit validated and not exported as a sewing pattern.
Folds/pleats are supported as data and tested on cloth fixtures; there is no pleat editing UI or cuff preset.
Flat and finished shapes are inspectable. Stages 4–6 were not implemented in that session.
The extra band-contact work costs computation; do not describe this as an interactive live solver.

## Dots on the cloth, and cloth that hangs too long (2026-12-10)

The owner: folds, density and above all the look are not like real garments. Compared with photos of plain worn tees
(Unsplash: front, three-quarter, oversized) and with the CLO frames in `docs/research/images/clo3d/`.
- **A grid of dots over every garment (fixed).** three.js r187 softens shadows with five samples turned by a per-pixel noise,
  meant to be blended over frames (TAA) that this viewer never blends. Where cloth half shades itself the noise showed as a
  halftone grid. `steadyShadowFilter` (run by `StudioLights` before any material compiles) samples one fixed 16-point disk instead.
  Checked in `tests/garment/steadyShadowFilter.test.ts`; with it the soft vertical folds that the dots hid can be seen.
- **Fabric maps from afar (fixed).** The GPU's own mip levels average 2×2 pixels; jersey's 0.8 mm wales do not fit 1 mm pixels and
  9% of their relief stayed as a beat. `fabricMipmaps` (fabric worker, 0.11 s a fabric) smooths each level first: 0.5%.
  `tests/garment/fabricMipmaps.test.ts`. The close-up still shows the knit.
- **The default woman has a belly ahead of her bust.** With the shared default measurements (96/82/98) her front is 20.2 cm
  forward at the waist and 18.7 cm at the bust, so a slim tee clings to the belly and looks pregnant from the side. It follows
  from a waist only 14 cm under the bust; not a cloth fault. A woman's own measurements change it.
- **Found, not kept: the cloth hangs too long.** One pass over the grain constraints a substep leaves cloth stretched by its own
  weight far beyond its numbers: the regular jersey tee's front 3–5.5% where 160 g/m² on 250 N/m gives 0.25% (error grows as
  stiffness × substep² / mass, so the fine cloth is worst). Carrying each constraint's λ from pass to pass (`grain.held`, XPBD) with
  16 passes on the fine cloth gives 0.9% and a hem 1.6 cm higher, for about 7 s more a drape. Also: the fine stage runs 0.4 s and the
  sewing ramp is 0.4 s, so the fine cloth reaches its cut lengths only on its last substep and never rests at them. Both cures bring
  the cloth to its true length, and both pull the slim V-neck tee into the woman's armpit: 8–47 crossings at x ±0.165, y 1.24–1.27
  (front and back bodice at the side seam, pinched between arm and side), 2 on the silk dress, up to 24 on denim trousers. So the
  armpit pinch must be solved first. Seen in a section at y 1.255 (left side, 18 crossings with both changes): in the wedge between
  the side of the chest and the sleeve's inner wall (about 1.5 cm), the back bodice and its turned-in allowance buckle and fold onto
  themselves, and self-contact lets the fold pass through. Next: make self-contact hold in that wedge, then take the 16 passes. Softer and harder squashing (50× → 10× → 1×) changes little to look at; 10× gave 47 there.
- **Folds prefer the mesh, measured at 7.5 mm:** strips cut 30–45° to the grain droop 69.7° where the elastica gives 75.4° (0°: 74.9°).
  More lattice jitter (0.08 → 0.5) changes nothing; only an irregular mesh would.
- The raking main light stays (agreed 2026-12-08). Real product photos are lit more from the front; not changed.

## Off-grain bending: the "folds prefer the mesh" fault was the test rig (2026-12-14)

- After CLO research (`reports/CLO3D cloth garment and avatar engine.md`), an irregular CLO-like mesh (Poisson-disk points, smoothed)
  was built to cure the recorded fault above. Measuring first showed the fault itself was not real: a strip turned off the grain was
  clamped at a ragged edge (lattice or scattered points do not lie on the clamp line once the strip is turned), so it overhung more
  or less than intended. With the clamp edge meshed as a line (`tests/drape/offGrainDroop.ts`), the square lattice bends within
  3.2° of the elastica at every cut 0–90° (bending length 2.5 cm, overhang 10 cm: 74.0–75.8° coarse, 74.4–75.8° fine, exact 77.2°;
  overhang 15 cm: 82.6–84.5°, exact 83.9°). The irregular mesh measured the same (74.4–76.5°), so it was not adopted: it would only
  risk the clean vertical folds the lattice was chosen for. Guard: `tests/drape/offGrainBending.test.ts`.
- Not measured: whether the lattice biases the direction of buckling folds (cloth under compression), as opposed to a single smooth bend.

## Per-piece mesh fineness: built, switched off (2026-12-14)

- `cutGarment(design, spacing, fineness)` meshes each piece at its own share of the spacing (`DRAPE_PIECE_FINENESS`, by piece id), as CLO
  sets the particle distance per piece. Seams already share point counts, so a fine piece sews to a coarse one; `weldPanels` takes a
  spacing per piece. `tests/garment/pieceFineness.test.ts` checks the meshing with sleeves at 0.75 and the neckband at 0.5.
- The studio's table is **empty** (no change to any garment), because both settings tried broke checks:
  - sleeves 0.75 (with bands 0.5): scorecard "cloth between hand and hip lies still (female, hands on hips)" fastest point 0.87 m/s (limit 0.5);
  - bands only (neckband, waistband, deel collar 0.5): scorecard 23/23, but `tests/garment` failed "tee in satin", the ruffle study and "a jersey pants
    on a … body rests without passing through itself". The same run without the change fails only "no cloth passes through cloth: in the tee,
    in the trousers, or between them" (which passed with it).
- Same family as "Findings, stage 1a": which contact check fails shifts with any small mesh change. Switch the table on only after
  armpit and hip contact stop circling (`docs/research/clo3d-gap.md`, step 1).

## Strengthen and seam folds (2026-12-14)

- `GarmentPiece.strengthen`: the piece bends that many times stiffer (CLO's Strengthen; `DrapeMesh.stiffen` per particle, used in
  `createDrapeState`'s rigidity). `GarmentSeam.fold` (`{ angle, strength }`, CLO's fold angle and strength): `seamFolds` adds a crease on
  every step of the sewn line. Tests: `tests/garment/strengthenAndSeamFold.test.ts` (8× strip = twice the bending length within 1°; a
  plain seam lies flat; a 90° seam fold holds 90° ± 15°).
- In use: the deel's stand collar is interfaced at 2.5× (`deelCollarPiece`); it stands closer to the neck instead of flaring at the front.
  4× and 8× pushed it through the neckline (14–24 crossings in `tests/garment/deel.test.ts`). No tee piece uses either yet.
- Still failing before and after: "no cloth passes through cloth: in the tee, in the trousers, or between them" (scorecard is 23/23).

## Open 3D defects after the photo work (2026-12-21, Terminal A)

- A hood on the dress form (no head) folds in on itself: jersey 27 / 51 crossings (coarse / fine), fleece 34 / 109. Tests cover the whole body only.
- A zip jacket with a hood in jersey on the body: 0 coarse, 9 fine crossings; fleece is clean.
- Deel in poplin, denim, silk and satin crosses on the form (poplin 8, denim 98 since the goal-cleanup merge, cause not found), so
  `DEEL_DRAPE_FABRICS` offers jersey, linen and wool only.
- A jersey dress cut at the waist (a sash, a flared skirt or a waist part) crosses once in its armhole band at the underarm.
- The shirt collar crosses itself in the live cloth on tee and jacket (the server drape is clean).
- Long trousers heap on the floor (a plain 110 cm trouser: 472 crossings), so trousers take no hem part.
- Jacket sleeve cap ease is 1.2–1.6 cm from ALD p.142's own points, under the woven 1.5–3.0 cm the status bar warns at: owner or pattern maker to set the jacket's range.

## Landed with the 2026-12-22 merge of main into clo-workflow (Terminal A)
- Undone from main, both unfinished by their own notes: the nipple-membrane body (#41, `smoothNipples`: "bust test misses by 0.4 mm;
  satin deel 5 crossings") and the D-63 untangle in `refineDrape` ("Not landed"; `untangleAtStart.ts` and its probe kept for that work).
  With them, 24 drape tests failed; without, the 21-tee fingerprint is bit-identical to the agreed drapes (photo-next cdf7aca9).
- Still failing, and failing on main 759b1e14 by itself (worse there): **the belted deel** in every cloth (wool: 188 crossings here,
  274 on main; sash off the waist line), from the `belt-outside-wip` merge (#58, 6af8d990 "WIP belt over the garment"). Needs its owner.
- Also failing: stylePairs "dropShoulder · polo · straight" and "setIn · shirt · straight · pocket" (from main's side; not yet traced).

## The tied bow passes through the front: cause found, not fixed (2026-12-23)

`tests/ornaments/ornamentsDrape.test.ts` "a bow at a tee's neckline" fails with 12 crossings, all between the bow (`part-1`) and the
front. Probes (fine-stage crossings listed by piece) show where they come from:
- **Cause.** `patchOnMark` stitches the bow down all round, and `weldPanels` welds its sewn edge to the mark on the front. At the coarse
  15 mm the bow's loops and 1.6 cm tails get no lattice points (`meshPolygon` keeps them 0.6 spacing off the edge): 34 points, every one
  on the outline, so all of them are front particles. The bow is a flat skin of chords between welded points, and the curved front's own
  points inside the mark bulge through it. Neither contact nor the crossing check can see this: every bow triangle lies in those points'
  one-ring, which both leave out. The coarse drape therefore reads 0 crossings, firm contact starts, and the tangle is real but hidden.
- **Where it shows.** `refineDrape` cuts the bow again at 7.5 mm, now with points inside, and `carryOver` lays them on the coarse chords.
  The front's fine points inside the mark then cross them: 6 crossings at the first fine step, all front-only edges through bow-only
  triangles or bow-only edges through the front. Firm contact never starts, and 12 crossings are left at the end.
- **Tried and failed: cutting the bow finer** (`pieceFinenessOf`, a bow at 0.5 of the distance). It first needs a fix in `constructionLines`:
  a mark is resampled at its own piece's spacing, not at the count its seam settled on in `cutGarment`, so a piece cut finer than the
  piece it is sewn to throws "Seam sewn ↔ mark:… is sampled unevenly". With that fixed, the coarse drape already has 5 visible
  crossings and the fine drape is worse (19 left). The patch is kept outside the repo (`bow-fineness-attempt.patch`, see the lane talk).
- **Next to try:** sew the bow only at its knot (an inner mark welded to the front, loops and tails free as on a real bow), or keep the
  front's own points out from under a patch stitched all round (no lattice points inside a mark loop). Either changes only garments with a
  shaped patch, so the fingerprint should stay identical.
