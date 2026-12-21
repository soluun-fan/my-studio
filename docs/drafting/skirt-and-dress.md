# Skirts and dress assembly

Sources: ALD p.30 (dress blocks), SW p.14–19 (dress skirt, sheath skirt), GEO. ALD's skirt chapter (p.79–98) **not yet read**.

## 1. Choosing the structure from the spec

| spec | structure |
|---|---|
| `waistSeam: 'none'` + `silhouette: sheath | shift` | **One-piece dress block** (§2) |
| `waistSeam: 'natural'` | Bodice + skirt joined at the waist (**two-piece dress block**, §3, or a skirt module, §4–7) |
| `waistSeam: 'empire'` | Bodice cut at a high waist about 6 above the waist (ALD p.120 ref. 8, `dress-adaptations.md`), skirt from that line |
| `waistSeam: 'dropped'` | Bodice extended to a line below the waist, skirt from there. ALD has no dropped-waist dress; nearest is the low-waistband shift, ALD p.114 ref. 2 (`dress-adaptations.md`): depth and position need a D-n decision |

Skirt length: `length_mm` if set, otherwise named length measured from the waist: mini = waistToKnee − 15 · knee = waistToKnee · midi = waistToKnee + 15 · ankle = waistToFloor − 7 · floor = waistToFloor − 1. **TODO(pattern-maker)** confirm these offsets.

## 2. One-piece dress block (ALD p.30)
- **Unshaped:** extend the bodice block to the finished length and square across.
- **Close fitting:** trace the close bodice to the hip line and apply classic waist shaping. Square down from the CB and CF hip points to the hem. At the hem, the side seam is midway between CB and CF; square up to the hip-line side point and join to the waist side points with curves (back and front). **Extend back and front darts 13 cm below the waist** (diamond darts). Point labels checked against the p.30 diagram (2026-12-17): 1–4 on the waistline (CB, back side, front side, CF), 5–6 at the hem under CB and CF, 7 midway on the hem, 8 squared up from 7 on the hip line.

## 3. Two-piece (waist-seam) dress block (ALD p.30)
1. Trace the chosen bodice. Lower the front waist 1 cm. Apply classic shaping (close block) or side-seam shaping only (easy block).
2. Skirt: start a new frame below the bodice. CB waist = point 5, CF waist = point 6, waist to hip 5→7 → hip line 7–8, finished length 5→9 → hem 9–10.
3. Side seam at the hem: midway between 9 and 10 (point 11), square up to the hip line (12).
4. Waist side points 13 (back) and 14 (front) sit below the bodice side waist points, 1.25 above the waist line 5–6.
5. **Easy fitting:** curves 5→13→12 and 6→14→12.
6. **Close fitting:** move the front side point 2.5 in (14→15). Curves 5→13→12 and 6→15→12. **Back:** two darts each 1.75 wide, 12 and 14 long, one on each side of the bodice-dart line. **Front:** one dart 2 wide, 10 long, directly below the bodice dart.
7. **Validation:** skirt waist (darts closed) = bodice waist (darts closed) ± 2 mm, per side seam section.

## 4. Straight / pencil skirt module (SW p.18 "sheath skirt", interim)
- Frame: waist to hip down, length down. Width = hips/2 + 1.5 (3 cm total hip ease).
- Side seam: midway + 1 towards the front, raised 1 above the waist. Hip curve guides 2 each side of the side seam, blending 6.5 below the waist.
- Darts: back dart 13 long, the second back dart 12 long, front dart 12 long, positioned as in SW Fig. 10. Total suppression = (draft waist − finished waist/2) − 2 (waistband ease), split equally between the three dart positions.
- In a dress, skip the waistband ease and take the skirt waist from the bodice (§3 step 7).
- **Replace with the ALD p.80 tailored skirt block when those pages are available.** Now written up: `tailored-skirt.md` (2026-12-16). In a dress the skirt comes from the two-piece dress block (ALD p.30, §3), not the tailored block (ALD p.82).

## 5. A-line and six-gore — ALD method now in `tailored-skirt.md` (ALD p.88–93)
The ALD methods are written up in `tailored-skirt.md` (A-line ref. 10, four gore ref. 11, gored A-line ref. 13, six-panel gored ref. 16). Where they differ from the interim notes below, ALD wins. Interim notes (pre-ALD):
- **A-line:** from the straight skirt, slash from the hem to each dart point and close each dart fully or partly, so the waist suppression turns into hem flare. Add side-seam flare (default 4 cm per side at the hem). Param `flareClosure ∈ [0, 1]`.
- **Six-gore:** split the front and back into a centre panel + side panel along the dart lines, and add equal flare to each panel edge. Param `goreFlare` per seam.
Implement behind a feature flag. Do **not** ship until a pattern-maker signs them off.

## 6. Circle skirts (GEO)
Let `W` = finished waist edge length in cm (bodice waist with darts closed, + 1 ease for standalone skirts).
- **Full circle:** inner radius `r = W / (2π)`. Cut as 2 half-circles (side seams) or 4 quarters.
- **Half circle:** `r = W / π`. Cut as 2 quarter-circles on the fold, or 1 piece with a CB seam.
- Outer radius = `r + skirtLength`. Hem allowance 1 cm (narrow hem).
- Bias stretch: circle skirts drop on the bias. Sewing steps must include "hang 24 h, then level the hem". Engine param `circleWaistReduce` (default 0, pattern-maker may set ~0.5–1 cm).
- Validation: fabric width check. If `r + length > fabricWidth`, propose more panels (layout module).

## 7. Gathered (dirndl) skirt (GEO)
- Rectangles: total width = `W × fullnessFactor` (default 1.8; light woven 2.0–2.5, heavy 1.5), height = length + hem allowance. Split into front and back panels at the side seams. If wider than the fabric, split further and add seams.
- Gather marks at quarters, matching the bodice CF, side seams and CB.

## 8. Closure interactions
- `center_back_zip`: CB seam on the bodice and skirt (or CB seam on the one-piece). Zip opening from the neck to 18–20 cm below the waist; allowance 2 cm on the opening.
- `side_zip`: left side seam, from 2 below the underarm to 18 below the waist.
- `front_buttons`: see `adaptations.md` §4.
