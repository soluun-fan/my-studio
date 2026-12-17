# Sleeves and armholes

Sources: ALD p.24–25 (one-piece sleeve), p.28 (sleeveless), p.50–55 (adaptations); SW p.16, 21 (crown height theory).

## 1. One-piece sleeve block (ALD p.24) → `sleeve.style: 'plain_set_in'`

ALD drafts the sleeve **against the finished bodice armhole**. All "curve" lengths are measured along the bodice armhole curve, never as straight lines. Inputs: armscye (total armhole length measured on the bodice), sleeveLength.

Bodice reference points: 5A (front balance on armhole), 6 (front shoulder point), 8 (back shoulder point), 4 (back balance), 10 (underarm point on the side seam).

| Step | Construction |
|---|---|
| 1 | On the bodice's armscye (underarm) line, below the outermost point of the front armscye: a vertical from 1 touches the front armscye (p.24 text, p.25 diagram; checked 2026-12-17). 1 is **not** on the sleeve's centre line: that is squared down from 7. The line through 1 is the bicep / underarm level; 11 and 12 end on it |
| 1→2 | armscye/3 − 0.5 (groups s6_8, s10_14) or − 0.3 (s16_20, s22_26), **upwards**; square across. This is the crown height: 7 lies on the line from 2 (p.25 diagram). `draftSetInSleeve` already drafts it this way (`initialCrown`) |
| 3 | Midpoint of 1→2; square across to 4 (back balance level); mark back balance point |
| 1→5 | (1→3)/2. Front balance point; matches 5A on the bodice |
| 5→7 | length of bodice curve 5A→6 **+ 1.0** (s16_20 +1.25, s22_26 +1.5). 7 = top of sleeve (shoulder balance) |
| 7→9 | length of bodice curve 4→8 **+ 1.0** (s16_20 +1.25, s22_26 +1.5). 9 = back balance |
| 5→11 | bodice curve 5A→10 − 0.3 (to the front underarm, on the bicep line) |
| 9→12 | bodice curve 4→10 − 0.3 (to the back underarm) |
| 7→13 | sleeveLength down; square across (wrist line). Square down from 11 and 12 to 14, 15 |
| Head | 12→9 hollow 0.75 · 9→7 raise 1.0 · 7→5 raise 2.0 at ⅓ from 7 · 5→11 hollow 1.0 |
| Wrist | 14→13 lower 1.0 · 13→15 hollow 1.0 |
| Shaping | Optional: narrow the wrist 3–5 total for slight shaping |
| Elbow line | at the bodice waist level |

**Sleeve-head ease:** ALD drafts a full, rounded head. The +1 / +1 additions minus the 0.3 / 0.3 reductions plus the curve rises produce the ease. For a flatter head, reduce the +1 values. Validation measures it: `ease = sleeveHeadLength − armholeLength`. Configured range per fabric weight goes in `engineParams.sleeveCapEase` (default `[1.0, 3.5] cm`, **TODO(pattern-maker)**: calibrate on muslins).

**Crown height (SW p.21):** the higher the crown relative to the armhole depth, the straighter the sleeve hangs (tailored). A lower crown makes the sleeve tilt up and widens the bicep while head length stays the same. Fitted dresses use full crown height. Use a lower crown only for relaxed fit (v1.1).

## 2. Length variations (ALD p.50)
- **Straight sleeve:** hollow both underarm seams 0.5.
- **Short (`type: 'short'`):** cut line midway between the bicep line and the elbow line. Shape in 1.5 at the hem on each underarm seam.
- **Elbow:** cut at the elbow line.
- **Three-quarter:** midway between the elbow and wrist lines.
- **Long:** wrist line. For `hem: 'cuff'`: shorten by the cuff depth, narrow 2.5 at the wrist, and add a back opening midway between the centre line and the back underarm seam (ALD p.50 "shirt sleeve"; the cuff piece is TODO).
- **Cap (`type: 'cap'`):** v1 approach is the short sleeve cut 6–8 cm below the head at the underarm, tapering to 0 at the underarm. **TODO(pattern-maker)**: ALD p.54 "inset cap sleeve" (#20) only partially read.

## 3. Puff variations (ALD p.54)
- **`puff_top` (gathered head, #17):** trace the sleeve at the chosen length. Divide the head into 5 sections above the back balance point. Slash and open (default 1.5 cm per slash, param `puffHeadSpread`). Gather marks at the tops of sections 1 and 5. The hem is unchanged.
- **`puff_top_bottom` (puff sleeve, #16):** trace the short sleeve. Divide into 6 full-length sections. Slash and open (default 2.5 cm per slash, param `puffSpread`). Add extra height at the head (default +2 cm at the centre) and extra depth at the hem (+2 cm at the centre), blended to 0 at the underarms. Gathered into a band (`hem: 'cuff'`) or elastic (`hem: 'elastic'`).
- **Wide-shoulder side effect (ALD p.54 note):** raised gathered heads make shoulders look wider. Default: **remove 1 cm from the bodice shoulder at the armhole and add 1 cm to the sleeve head**. Engine param `puffShoulderNarrow = 1.0`.
- Spread defaults are ours. **TODO(pattern-maker):** confirm with muslins.

## 4. Sleeveless (ALD p.28) → `sleeve.type: 'sleeveless'`
On the close fitting block:
1. Take 1.5 off each side of the side seam (front and back).
2. Raise the scye-depth line 1.
3. Shoulder: 1 in from the shoulder point, front and back (points 3, 4).
4. 1 in and 1 up from the pitch points 16 (back) and 31 (front) (points 5, 6).
5. Underarm 1 above the original (point 7). Redraw the armhole through 3, 5, 7, 6, 4.
6. Waist shaping becomes 9 total: back dart 2.5 · back side 1 · front side 2 · front dart 3.5.
Finish: armhole facing or lining (finish module, TODO).

## 5. Validation hooks
- Sleeve head length vs. armhole length within `sleeveCapEase`. Gathered styles skip this check and instead check `gatheredHead / armholeSegment` within `[1.2, 1.8]`.
- Balance notches: sleeve 5 ↔ bodice 5A, sleeve 9 ↔ bodice 4, sleeve 7 ↔ shoulder seam. Distances along both curves must match after ease allocation (ease split: 40% front, 60% back, **TODO(pattern-maker)**).
- Underarm seams front and back are equal length (±1 mm).
