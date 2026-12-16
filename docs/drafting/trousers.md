# Flat trouser block, two-piece

**Source:** Aldrich, *Metric Pattern Cutting for Menswear*, 5th ed., ch. 2, "The two-piece trouser block (woven or jersey fabrics)". The section starts at PDF p. 36 in the uran Drive copy (contents link, not a printed page number).
**Scope:** menswear, casual, no waist darts or fly. The book says it sits about 2-4 cm above the trouser waist. Its **classic** trouser block is in ch. 9 (PDF p. 210), outside the pages I could read.
**Seam allowance:** includes 1 cm except on edges marked as having none. From the labels, waist and hem appear to carry none (Inferred).

## Inputs (M, cm)
seat 102, body rise 28.2, inside leg 80

## Front
Origin 0 is at the side waist. x runs to the centre front, y runs down. Let `W = seat/4 + 4` (easy: + 8) and `R = rise + 2` (easy: + 4).

| Point | x | y |
|---|---|---|
| 1 crotch line, side | 0 | R |
| 3 knee line | 0 | R + inside leg/2 |
| 2 hem line | 0 | R + inside leg |
| 6 centre front waist | W - 1 | 0 |
| 7 start of crotch curve | W | R - R/4 |
| 8 crotch point | W + W/4 - 0.5 (easy: + 0.5) | R |
| 9, 10, 11 crease | W/2 + 1 | crotch, knee, hem |
| 12 / 13 hem, side / inseam | crease -/+ (W/3 + 1) | hem |
| 14 knee, side | where line 1-12 crosses the knee | knee |
| 15 knee, inseam | mirror of 14 over the crease | knee |

The crotch curve 7 -> 8 passes 3 (easy: 3.25) diagonally from corner 4 = (W, R). Inseam: 13-15 straight, then 15-8 hollowed by 1. Side: 0-1-12.

## Back (drawn over the front)
| Point | Rule |
|---|---|
| 17 centre back waist | 5 in from point 6 toward the side, then up 4 |
| 18 side waist | 4 (easy: 5) outside point 0 |
| 19 start of crotch curve | on x = W, R/2 above the crotch line |
| 21 crotch point | front fork length + 0.5 (easy: + 1) beyond point 8, then 1 down |
| 22 / 24 hem | 1 outside 12 / 1 outside 13 |
| 23 knee, side | where line 18-22 crosses the knee |
| 25 knee, inseam | outside 15 by the distance 14-23 |

The crotch curve 19 -> 21 passes 5.5 (easy: 6) from corner 4. Inseam: 24-25 straight, then 25-21 hollowed by 2.

## Reference values (Measured, M)
| | Basic | Easy |
|---|---|---|
| Side seam front / back | 110.35 / 110.48 | 112.40 / 112.61 |
| Inseam front / back | 80.80 / 81.53 | 81.30 / 83.28 |
| Half waist, front + back | 56.29 | 65.25 |
| Hem front / back | 21.67 / 23.67 | 24.33 / 26.33 |

- The side seams match within about 0.2 cm. That supports reading 18 as *outside* 0, which the text does not say.
- The back inseam is longer by 0.7 (basic) and 2.0 (easy). Do not test for equality. Flag the easy block: confirm against the diagram or re-true it.
- The waist is much larger than the body because this block is gathered onto elastic or reduced later (Inferred).
