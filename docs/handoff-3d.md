# Handoff: 3D garment engine (`/studio`), 2026-12-08

Branch `feat/garment-engine`. **Work in progress: do not merge into main yet** (3 failing tests, not yet looked at in the
browser). Delete this file once stage 1 is finished and `CLAUDE.md` is up to date.

## What the owner asked for

Follow CLO 3D's way of working and cloth behaviour, built by us (not its code, avatars, icons, names or screen design). The plan
is `docs/research/clo3d-plan.md`: six stages, each with a target frame. On 2026-12-08 the owner approved all of them: "i would
appreciate you finish all the steps in full go, since id agree and give you full authority".

## Where it stands

| Stage | State |
| --- | --- |
| 1. Any garment, one system | Code written; 3 tests fail; app never opened with it |
| 2. Live engine in the browser | Designed (below), no code |
| 3. Darts, gathers, pleats, bands | Not started |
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
