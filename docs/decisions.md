# Engine decisions log

Decisions taken where `docs/drafting/` is silent or ambiguous. The owner asked us (2026-12-02) to decide
these ourselves instead of stopping. Every one is marked in code with `DECISION(D-n)` plus
`TODO(pattern-maker)`, and must be confirmed against the book / a muslin before shipping (SPEC §8).

**Status 2026-12-02:** the owner reviewed and accepted D-1 … D-17 and every `VERIFY` reading in the engine.
Physical sign-off (muslins on 2 bodies, `docs/fit-log.md`) is still required before a module ships (SPEC §8).

| ID | Topic | Decision | Why |
|---|---|---|---|
| D-1 | Enclosed-seam allowance (SPEC §13 2b) | **1.0 cm** (neckline, armhole with facing, set-in armhole) | Home-sewer friendly; SPEC recommendation |
| D-2 | Back waist dart top (ALD p.29) | Apex on the back dart line, **2 cm below the scye line** | Common Aldrich practice; text gives no length |
| D-3 | Front waist dart top | Apex at the **bust point, shortened 2 cm** (trueing rule 5) | bodice-block.md §4 rule 5 |
| D-4 | Front waist drop by size group | s6_8, s10_14: 1.0 cm · s16_20: 1.5 cm · s22_26: 2.0 cm | Doc says "1.5–2 from s16_20 up" |
| D-5 | Front waist blend | Smoothstep curve: horizontal at CF and at the side seam | "blended with a curve"; horizontal ends keep CF and side seams square |
| D-6 | Waist-seam dress on the easy block | **Side-seam shaping only** (ALD p.30 step 1). semi_fitted 9 cm, relaxed 4 cm, split equally back/front, never tighter than waist/2 + 3 | p.30 step 1 overrides the p.29 dart proportions for dresses |
| D-7 | Bodice side seam trueing | Front side-waist point moved along the waist so both side seams are equal | SPEC §8 seam-pair rule (±1 mm) |
| D-8 | Skirt back darts (ALD p.30 step 6) | Centres 2 cm either side of the bodice dart line; CB-side dart 14 long, side dart 12 long | "one on each side"; longer dart nearer CB as in ALD skirt blocks |
| D-9 | Skirt hip curve 13→12 | Leaves the waist point along the chord to 12, arrives vertical at 12 | Convex hip shape, straight seam below the hip |
| D-10 | Skirt waist / side trueing | Skirt side-waist x adjusted until skirt waist (darts closed) = bodice waist; front side-waist y adjusted until skirt side seams are equal | p.30 step 7 (±2 mm) and SPEC §8 (±1 mm) |
| D-11 | Sleeveless on the easy block | Same p.28 steps 1–5 as on the close block; waist shaping stays per fit | p.28 only describes the close block |
| D-12 | Sleeveless shaping for personal measurements | Classic total × 9/12, split 2.5 / 1 / 2 / 3.5 (of 9) | Gives exactly the book's 9 cm at the standard size |
| D-13 | Hem allowances not in the table | Gathered skirt 4 cm (straight hem); dress skirt (p.30) 4 cm like a straight skirt | adaptations.md §5 |
| D-14 | Gathered fullness by fabric | light 2.25 · medium 1.8 · heavy 1.5 | Midpoints of skirt-and-dress.md §7 ranges |
| D-15 | Dart legs on curved waists | Leg ends placed on the waist curve, then the shorter leg extended so both are equal | Trueing: legs equal (SPEC §8) |
| D-16 | Bust dart in final patterns | Shortened 2 cm from the bust point (rule 5); back shoulder dart kept full length | bodice-block.md §4 |
| D-17 | Cut line at darts | The cut line runs straight across the dart mouth; the "V bulge" (trueing rule 4) is not drawn yet | TODO: rule 4 |
| D-18 | Notches on seams the docs don't cover (SPEC §8 "notches") | Side seams only, for now: bodice side seams get one notch at half their length; skirt side seams get a hip notch at the back skirt's waist→hip-level distance, placed at the same distance on the front. Measured from the waist (top) end. Notch = 6 mm cut into the allowance from the cut line | Notches must pair by distance along the seam (SPEC §8); ALD p.35 lists balance marks; sleeve notches come with the sleeve (sleeve.md §5). TODO(pattern-maker) |
| D-19 | Set-in sleeve front balance level | Place the sleeve 5A/front-pitch point at ¾ of the crown height, not ¼ of the crown from the top line; level 1→5 in the doc is treated as the reachable front balance level. | ALD p.24 text alone can read ¼ literally, but that point cannot reach the bicep/5A→10 segment. This interpretation is marked `VERIFY(ALD p.24)` and needs confirmation against the diagram and a toile. |
| D-20 | Set-in sleeve cap ease split | True the back cap to armhole back +12 mm and the front cap to armhole front +8 mm, giving 20 mm total on the finished size-12 sample. | The sleeve doc lists equal +1 additions and −0.3 reductions; the 12/8 split is a working allocation with 40% front / 60% back, TODO(pattern-maker). |
| D-21 | Set-in sleeve wrist opening | Use the measured wrist circumference as the long-sleeve hem opening; taper the three-quarter sleeve to the midpoint of bicep and wrist and use fitted proportions for elbow/short hems. | The ALD excerpt specifies the levels and narrowing direction but not exact engine allowances for every length. TODO(pattern-maker): confirm against muslins. |
| D-22 | Sleeveless waist shaping | Preserve the classic fitted measurement target while using the p.28 2.5/1/2/3.5 split of 9 cm proportions for sleeveless fitted dresses. | Supersedes the earlier 9/12 reduction for personal measurement targets; TODO(pattern-maker): verify the curved waist in a toile. |
| D-23 | Skirt hip width source | Draft the hip width from the measured hips independently of the bust-based bodice frame; the standard skirt relationship remains measured hip circumference + 5 cm ease. | The half-width is a body dimension, not a property of the bodice block. |
| D-24 | Long sleeve opening check | Compare the nett sleeve hem edge to the measured wrist circumference with a 1 mm tolerance and report `sleeve_wrist_opening`. | Keeps the generated hem usable instead of intentionally failing the long-sleeve design. |
