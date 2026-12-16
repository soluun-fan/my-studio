# Knit tee block

**Source:** Winifred Aldrich, *Metric Pattern Cutting for Menswear*, 5th ed. (Wiley, 2011), ch. 2, "The tee shirt and knitwear blocks". PDF p. 46 in the uran Drive copy, taken from that file's contents links. This is not the printed page number.
**Scope:** menswear, jersey, size M. Do not label it as a women's block.
**Seam allowance:** the block already includes 1 cm, except on edges the book marks as having none. The centre fold and the hem carry none. **Subtract 1 cm on shoulder, armhole, side, cap and sleeve seam if uran stores sew lines.** The neck edge is not clear from the text (the diagram was not readable), so check it.

## Inputs (M, cm)
chest 100, half back 20, back neck to waist 44.2, scye depth 24.4, neck 40, sleeve 65, close wrist 17.8, finished length (free)

## Body
Origin 0 is at the top of the centre line. x runs to the side, y runs down. Back and front differ only at the neck. "Easy" replaces the close-fit value.

| Point | x | y | Easy fit |
|---|---|---|---|
| 1 waist | 0 | nape-waist + 1 | |
| 2 hem | 0 | finished length | |
| 3 underarm line | 0 | scye + 1 | scye + 2.5 |
| 4 | 0 | y3 / 2 | |
| 5 | 0 | y4 / 4 | |
| 7 neck at shoulder | neck/5 - 1 | -1.5 | |
| 9 armhole, mid | half back + 1 | y4 | half back + 2 |
| 11 shoulder tip | x9 + 0.75 | y5 | |
| 12 underarm | chest/4 + 2.5 | y3 | chest/4 + 4 |
| 13 side hem | x12 | y2 | |
| 14 front neck drop | 0 | neck/5 - 2 | |

Join 7-11 for the shoulder. The armhole runs 11 -> 9 -> 12. Back neck runs 0 -> 7, front neck 14 -> 7.

## Sleeve (half, centre on the fold)
1. Cap height = y3 / 2.
2. Straight line from cap top (15) to underarm (18) = straight distance 11-12 on the body + 2.5. This gives the bicep: `x18 = sqrt(line^2 - capHeight^2)`.
3. Point 20 is one third of that line, measured from the underarm.
4. Underarm third: hollow by 0.75. Upper two thirds: raise by 2.
5. Half wrist = wrist/2 + 3 (easy: + 3.5). For a short sleeve, come in 4 at the hem instead. The book applies the shaped underarm seam to the close-fitting block only.

## Reference values (Measured, M, length 70)
| | Close | Easy |
|---|---|---|
| Straight 11-12 | 22.96 | 24.35 |
| Shoulder 7-11 | 15.47 | 16.48 |
| Armhole, one side | 25.31 | 26.88 |
| Half cap | 26.13 | 27.49 |
| Cap minus armhole, per side | +0.82 | +0.62 |
| Chest, block / after removing SA | 110 / 106 | 116 / 112 |

The armhole and cap lengths depend on my curve handles, so test them with about 0.5 cm tolerance. Test the point coordinates tightly.

**Inferred:** 10-11 is horizontal and outward. The text gives only the 0.75 distance. The shirt block in the same chapter is worded the same way.
**Very close fit (Sourced):** the book says to draft the body without the ease amounts.
