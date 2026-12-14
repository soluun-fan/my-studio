# Handoff: 3D garment engine (`/studio`), 2026-12-08

Branch `feat/garment-engine`. **Work in progress: do not merge yet** (three pre-existing regression failures remain). Delete this file once stage 1 is finished and `CLAUDE.md` is up to date.

## What the owner asked for

Follow CLO 3D's way of working and cloth behaviour, built by us (not its code, avatars, icons, names or screen design). The plan
is `docs/research/clo3d-plan.md`: six stages, each with a target frame. On 2026-12-08 the owner approved all of them: "i would
appreciate you finish all the steps in full go, since id agree and give you full authority".

## Where it stands

| Stage | State |
| --- | --- |
| 1. Any garment, one system | Browser checked; three baseline tests still fail |
| 2. Live engine in the browser | Designed (below), no code |
| 3. Darts, gathers, pleats, bands | Implemented construction study; stronger ruffle tests pass; release gate still has baseline failures |
| 4. Layers and fine cloth | Only tangle recovery exists (`src/lib/drape/untangle.ts`) |
| 5. Fit maps, posing by joints | Not started |
| 6. Deel | Not started; needs a trustworthy drafting source |

## How it works now (the drape and 3D-building parts of `CLAUDE.md` still describe the deleted tee-only code)

`src/lib/garment/`, the same code for tee, dress, skirt and trousers:
`designGarment` (pieces, seams and placement as data) → `cutGarment` (mesh) → `arrangePieces` (flat pieces wrapped round the body) →
`sewOnMannequin` (threads pull the seams shut, arms held out; trunk first, then sleeves; always in jersey, shared by all fabrics) →
`clothOf(..., true)` (seams welded) → `settleGarment` (arms move into their pose, cloth falls until 2 s) → `drapedParts` → `drapeGarment`.
Solver: `src/lib/drape/stepDrape.ts`. Service: `getDrapedGarment` → `drapeWorker`. Browser: `useDrapedGarment`.

## Checks on this commit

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

1. Fix the three failing tests at their cause.
2. Possible speed-up, not built: stop early once the cloth is still (not on the bare torso, whose sleeve support thins until 1.8 s).
3. Run the app and look at all four garments: sewn, separated, close-up, trousers on the body. Compare trousers with the frames
   "Outfit 1–4 s". Then `npm run shots` before (commit `55413a8`) and after, and look at every image.
4. Bring `CLAUDE.md`, `docs/roadmap.md` and the plan's status up to date.
5. Stage 2, as designed:
   - Make `sewOnMannequin` and the falling loop generators that yield each substep and take a ready form and particle spacing. The
     server runs them to the end; a browser Web Worker runs them in time slices.
   - Split `clothFormOf` into surfaces (server, reads body files from disk) and distance fields (pure). A new route sends the surfaces,
     arms and landmarks.
   - The worker posts the pieces and thread pairs once, then point positions about 30 times a second. Live mesh about 20 mm at 1/360 s;
     `elasticGrip` must then be given the substep instead of using `DRAPE_SUBSTEP`.
   - A Simulate button replays arranged → threads → sewn → falling, then stays live. Dragging holds the nearest points to the pointer,
     with orbiting off. Stopping returns to the server's garment. Text in Mongolian and English.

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
  on the owner's computer. `clo3d-engine.md` there is still empty.
- The product goal is the deel and other Mongolian garments, so prefer general solutions to tee-only ones.
- Open question: should the bare torso be the default mannequin? It is `shoulders` now.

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
Flat and finished shapes are inspectable; live assembly/dragging remains Stage 2. Stages 4–6 were not implemented.
The extra band-contact work costs computation; do not describe this as an interactive live solver.

## Hanging stretch: measured, not fixed (2026-12-14, branch `fix/hanging-stretch`)

Measured with `tests/drape/grainStretch.ts` (stretch along the grain, pattern y, per piece: mean / 99th percentile / max, %)
after `settleGarment` (this branch has no `refineDrape`, `prepareFall`, live cloth or firm contact). Default tee.

| | front | back | sleeves | neckband | underarm crossings |
| --- | --- | --- | --- | --- | --- |
| jersey, form (limit 8%) | 3.36 / 13.9 / 28.7 | 3.01 / 12.8 / 23.1 | 2.5 / 14 / 19.5 | −1.7 / 6.4 | 0 |
| jersey, female body | 3.46 / 11.5 / 30.0 | 2.74 / 10.6 / 15.0 | 1.8–2.0 / 10 / 16 | −1.1 / 8.2 | 0 |
| poplin, form (limit 1.2%) | 1.72 / 12.1 / 25.6 | 1.73 / 11.8 / 24.6 | 1.9–2.3 / 11–12 / 15.9 | −1.1 / 7.3 | 0 |
| poplin, female body | 1.79 / 9.4 / 26.8 | 1.30 / 6.8 / 17.2 | 1.8–2.0 / 8–10 / 12 | −1.1 / 6.8 | 0 |
| denim, form (limit 0.8%) | 1.47 / 11.3 / 25.2 | 1.53 / 11.0 / 22.5 | 1.6–1.9 / 11 / 15.3 | −0.9 / 7.3 | 0 |
| denim, female body | 1.57 / 9.0 / 20.6 | 1.18 / 6.4 / 16.1 | 1.4–1.8 / 8–9 / 11 | −1.3 / 7.2 | 0 |

- **Armpit crossings are already 0** on all six (fabric × mannequin) on this engine: nothing to fix there.
- **Where:** by height (poplin, form, mean %): 15–20 cm above the underarm (shoulders) 2.7–5.2; the underarm 1.0; hanging
  cloth below it 1.2–1.6 at first, falling to 0.06 at the hem. Jersey: 5.2–8.1 at the shoulders (its 8% limit), 2.1–2.9 just
  below the underarm, 0.1 at the hem. The worst 2% of triangles are all 10–20 cm above the underarm, |x| 7.5–25.7 cm (neck to
  past the shoulder joint at 18.6 cm, into the sleeve cap), front, back and both sleeves, all lying on the form.
- **Tried (each reverted):**
  - Stretch-limit passes 2 → 6: poplin mean 1.7 → 1.3, p99 12 → 8–9, max unchanged (~25%); **4 underarm crossings** in poplin.
  - Ties (`drapeTethers` reach) at 0.25% slack instead of the fabric's limit, on all cloth: jersey front/back mean −⅓
    (form 3.4/3.0 → 2.1/1.8; body 3.5/2.7 → 2.35/1.3); woven −0.1–0.2; **jersey sleeves on the female body 1.8 → 3.1**;
    shoulders unchanged. A tie measures the straight line, shorter than the cloth's path over a convex shoulder, so it is
    never taut there.
  - The same ties on body panels only: **jersey sleeve spikes to 38–51%** where the tied body meets the untied sleeve.
  - Rib neckband ~50× softer: no change, so the band's pull is not the cause of the shoulder stretch.
- **Next:** the shoulder band is the main problem, not the hang. Candidates: a geodesic (over-the-body) tie or a
  contact-aware limit for cloth lying on the form; more passes only in the top band, checked against underarm crossings.
- New scorecard guard at today's level: jersey on the form, front and back mean along-grain stretch < 4%.
