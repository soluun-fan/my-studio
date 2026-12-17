# Bodice blocks

Source: ALD p.16–19 (blocks), p.29 (waist shaping), p.32 (trueing). Cross-check: SW p.13–14.
Blocks are **nett** (no seam allowance). One half-bodice: back on the left (CB at x=0), front on the right (CF line).

## 1. Close fitting bodice block (ALD p.16) → used for `fit: 'fitted'`

Inputs: bust, shoulder, napeToWaist, backWidth, waistToHip, dart, armscyeDepth, chest, neck. Worked example: `ALD_12_HS` (expected values in brackets).

**Frame**
| Step | Construction | Size 12 |
|---|---|---|
| 0 | Origin. Square down (CB line) and square across. | |
| 0→1 | 1.5 down. Point 1 = nape. | 1.5 |
| 1→2 | armscyeDepth + 0.5 down; square across (scye line). | 21.5 |
| 2→3 | bust/2 + 5 across. Square up and down: **CF line**. | 49.0 |
| 3→4 | up = distance 0→2 (+ size-step extra, measurements.md §4). | 23.0 |
| 1→5 | napeToWaist down; square across to 6 on CF (waist line). | 41.0 |
| 5→7 | waistToHip down; square across to 8 on CF (hip line; gives hips/2 + 2.5 ease, check this). | 20.6 |

**Back**
| Step | Construction | Size 12 |
|---|---|---|
| 0→9 | neck/5 − 0.2 across. Back neck curve 1→9. | 7.2 |
| 1→10 | armscyeDepth/5 − 0.7 down; square across halfway (back shoulder-slope guide). | 3.5 |
| 9→11 | shoulder + 1, a line from 9 meeting the guide from 10. Point 11 = back shoulder point. | 13.25 |
| 12 | Midpoint of 9→11. | |
| 12→13 | Dotted line 5 long, sloping 1 inward. Back shoulder dart 1 wide centred on it, legs equal. | 5 / 1 |
| 2→14 | backWidth/2 + 0.5 across; square up to 15 (on the guide line from 10; confirmed on the p.17 diagram, 2026-12-17). | 17.7 |
| 16 | Midpoint of 14→15 (back pitch / balance). | |
| 17 | Midpoint of 2→14; square down to 18 (waist) and 19 (hip). Back dart line. | |

**Front**
| Step | Construction | Size 12 |
|---|---|---|
| 4→20 | neck/5 − 0.7 across (towards CB). Point 20 = front neck point. | 6.7 |
| 4→21 | neck/5 − 0.2 down. Front neck curve 20→21. | 7.2 |
| 3→22 | chest/2 + dart/2 across (towards CB); square up. | 19.7 |
| 3→23 | (3→22)/2; square down to 24 (waist) and 25 (hip). Front dart line. | 9.85 |
| 26 | 2.5 below 23. **Bust point.** Line 20→26. | |
| 20→27 | `dart` across (away from CF). Line 26→27. Bust dart = 20–26–27. | 7.0 |
| 11→28 | 1.5 down from 11, square out approx. 10 to 29 (front shoulder guide; confirmed on the p.17 diagram, 2026-12-17). | 1.5 |
| 27→30 | shoulder length, a line from 27 meeting line 28→29. Point 30 = front shoulder point. | 12.25 |
| 22→31 | (3→21)/3 up from 22. Front pitch. | |
| 32 | Midpoint of 14→22; square down to 33 (waist) and 34 (hip). **Side seam.** | |

**Armhole curve:** a smooth curve through 11, 16, 32, 31, 30. At corners 14 and 22 the curve passes at these distances from the corner, measured on the 45° bisector:

| size group | from 14 | from 22 |
|---|---|---|
| s6_8 | 2.25 | 1.75 |
| s10_14 | 2.5 | 2.0 |
| s16_20 | 3.0 | 2.5 |
| s22_26 | 3.5 | 3.0 |

**Outline:** 1 → 9 → (shoulder dart) → 11 → armhole → 30 → 27 → (bust dart) → 20 → 21 → CF down. **Rule:** with shoulder seams joined, the neck and armhole must read as single smooth curves (validation: tangent continuity at 9/20 and 11/30 within 5°).

## 2. Easy fitting bodice block (ALD p.18) → used for `fit: 'semi_fitted' | 'relaxed'`

Same frame logic with these differences (renumbered as in the book):

| Step | Construction |
|---|---|
| 1→2 | armscyeDepth + **2.5** |
| 2→3 | bust/2 + **7** |
| 1→10 | armscyeDepth/5 − **1** |
| 9→11 | shoulder + 1 (0.5 ease + 0.5 extra length) |
| 2→12 | backWidth/2 + **1**; square up to 13; 14 = midpoint 12→13 |
| 4→15 | neck/5 − 0.7 (front neck point) · 4→16 neck/5 − 0.2 (front neck depth) |
| 15→17 | dart/2 (**half** the standard dart) |
| 3→18 | chest/2 + 1 + (15→17)/2; square up |
| 18→19 | (3→16)/2 − 2 up |
| 3→20 | (3→18)/2. **Bust point at 20** (on the scye line; confirmed on the p.19 diagram, 2026-12-17). Dart 15–20–17 |
| 11→21 | 1.5 down, square out 15 to 22 · 17→23 shoulder + 0.5 meeting line 21→22 |
| 18→24 | (12→18)/2; square down to 25, 26. Side seam |
| armhole | through 11, 14, 24, 19, 23; guides: s6_8 2.25/2.0 · s10_14 2.5/2.25 · s16_20 3.0/2.75 · s22_26 3.5/3.25 (from 12 / from 18) |

## 3. Waist shaping (ALD p.29)

- All waisted garments: **drop the front waist 1 cm** at CF (1.5–2 cm for large sizes, from group s16_20 up), blended to the back with a curve.
- **Classic shaping (close fitting block):** target half-waist = waist/2 + 3 (6 cm total waist ease). Total shaping = (block width at waist) − (waist/2 + 3). With the standard chart this is 12 cm, distributed: **back dart 3.5 · back side seam 1.5 · front side seam 2.5 · front dart 4.5**.
- For personal measurements the total varies. Engine rule: distribute the total in the same proportions (29% / 12.5% / 21% / 37.5%). Cap the front dart at 6 cm and the back dart at 4.5 cm, and push any excess into the side seams. **TODO(pattern-maker):** confirm, or replace with the ALD ch.13 method.
- **Reduced shaping (semi-fitted):** ALD's example removes only 9 cm, with the side seam eliminated. Engine default for `semi_fitted`: total shaping 9 cm on the easy block, same proportions.
- **Relaxed:** side seams only, total shaping 4 cm (2 back, 2 front). **TODO(pattern-maker)**.
- Dart lines: back dart on the line 17→18, front dart on 23→24. Darts are symmetrical about their line.

## 4. Trueing rules (ALD p.32) — apply after any adaptation
1. Where a curve meets a straight line, it must run in smoothly (tangent).
2. Neck and armhole curves must be smooth across joined seams.
3. Slash-and-spread outlines must be redrawn as smooth lines.
4. **Dart base:** shape the seam line so that when the dart is closed the seam is straight (add the "V" bulge at the dart mouth).
5. **Shorten the bust dart and the front waist dart by 2 cm** from the bust point in final patterns.
6. Optional close shaping: curve darts outward up to 0.3 cm and side/sleeve seams inward up to 0.5 cm. Never on skirt darts.

## 5. Unit tests (golden, size `ALD_12_HS`, tolerance ±0.5 mm on straight steps)
2→3 = 490 mm · 0→9 = 72 · 1→10 = 35 · 9→11 = 132.5 · 2→14 = 177 · 4→20 = 67 · 4→21 = 72 · 3→22 = 197 · bust dart opening 20→27 = 70 · total classic waist shaping (half) = 120.
