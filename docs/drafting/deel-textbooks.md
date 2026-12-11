# 9, 11-р ангийн сурах бичгийн дээлийн тэмдэглэл (read 2026-12-10)

Everything the two school textbooks say about cutting and sewing a deel, so nobody has to read the PDFs again. The method the
code follows is in `deel.md`; this file is the full extract it was taken from, including what is not built yet.

| Code | Book | Pages on the deel |
|---|---|---|
| DT9 | Г.Чулуунаа нар, «Дизайн технологи IX», 9-р анги, 5-р хэвлэл, 2022 (96 pp.) | 21–32 |
| DT11 | Д.Сэрээтэрдорж нар, «Дизайн зураг зүй, технологи XI», 11-р анги, 3-р хэвлэл, 2023 (196 pp.) | 95–113 |

The owner's copies: `~/Downloads/09_design_technology.pdf`, `~/Downloads/11_design_zurag_zui.pdf`. Their text is selectable,
but every formula is inside the figures: render the page and read it. DT11's figures are vector art (PyMuPDF
`page.get_drawings()` gives exact paths); DT9's are raster. Figure numbers below are the books' own.

## 1. Measurements (DT9 table 2.3, p.25)

Тх neck: through the collarbone points and the base-of-neck point. Тч/Тц bust: over the bust points and shoulder blades, under
the arms. Тбуг wrist: through the wrist point. Уд length: from the nape (хүзүү сээрний уулзвар цэг) down. Ух sleeve: from the
nape over the shoulder point to the base of the thumb. Nothing else is measured (no hip, no waist).

## 2. Base block «Дээлийн эсгүүр байгуулах» (DT9 Fig. 2.2 p.25 = DT11 Fig. 2.1.1 p.97)

Quarter block, centre on the right, sleeve to the left, shoulder fold on top. Built in code (`deel.md` §2):

| Line | DT9 | DT11 |
|---|---|---|
| Centre A–B | Уд | Уд |
| Shoulder fold A–A2 | Ух | Ух |
| A–A1 (top and hem) | Тч/4 + 3–6 | Тч/4 + 3–6 |
| A1–C underarm | Тбуг + 5 | Тбуг + 5 |
| Sleeve end A2–D | Тбуг | Тбуг |
| C–C1 / C–C2 / C–C3 | 7 / 6 / 2 | 7 / 6 / 2–3 |
| Hem flare beyond side line | 6–10 | 6–12 |
| Hem rise at the side seam | 1.5 (from the side line) | 1.5 (from the middle of the hem width) |
| A–З | «Тч/4+1» (misprint) | Тх/4 + 1 |
| З–З1, square at З1 | Тх/4 + 2 | Тх/4 + 2 |
| Энгэр offsets at chord quarters | 4.5, 7, 5 | 4.5–5.5, 7, 5 |
| Collar (half) | Тх/2 × (Тх/10 + 1), front: base up 1, corner 1.5 × 1.5 | same |
| Neck template | R = Тх/8, front quarter 1 cm deeper | same |

Measured from DT11's vector figure (drawing scale ≈ 1.36 pt per cm): the энгэр leaves З1 straight down and meets C2 level; the
hem curve's second control point is 12 % of the curved run in from H and 49 % of the rise up; the collar base is a straight
line from its midpoint.

## 3. Neck templates (DT11 Fig. 2.1.2, p.98)

A circle centred on the crossing of the centre line and the shoulder fold.
- Square and «мөөрөлжин» collars: R = Тх/8, front quarter 1 cm deeper (green).
- High stand and lying collars: R = collar length / 8, front quarter 1 cm deeper (red). The block's standing collar is Тх long,
  so this equals Тх/8.
- Round collar «тойруу зах»: R = Тх/8 + 1, front drawn down to a point 6–8 cm below the circle (teardrop).

## 4. Variants in DT11, not built

- **Fig. 2.1.1 lower, p.97:** a deel with a set-in sleeve. The neckline widens 6–8 cm, the shoulder drops 1–2 cm, the armhole
  meets Тч/4 + 2. The sleeve is drafted on its own (cap from Уар/ух + 1 and Уурд/ух, hem Тбуг + 4–6).
- **Fig. 2.1.2, p.98:** энгэр shapes «мөөрөлжин», «дөрвөлжин», «догол», «ташуу» (6–8 cm, 2 cm, 1 cm marks). Sleeves «бачуу»
  and «үзүүрээрээ нарийн» (Тбуг/2 + 1, Тшуу/2). Chest room 5–6 cm («амьсгал»). Knee line with 30–40 cm side slits («оноо»).
- **Fig. 2.1.3, p.98:** square collar «дөрвөлжин зах» (2 cm, 1, 0.5).
- **Fig. 2.1.4–2.1.6, p.98–99:** round collars «өндөр тойруу», «лам зах», «намхан тойруу». R1 = Тх/2 + 6–8 cm, R2 = R1 − 5,
  ends 20–25 cm at 45°, back centre on the deel's back centre. Cut on the 45° bias, folded and pressed to shape.
- **Fig. 2.1.7–2.1.8, p.99:** cuffs «туруу», «дэлбэн», «цомбон нударга», with marks Тбуг/2 + 1, 10 cm, 12–15 / 18–20 cm,
  3 cm, 1.5 cm, 9–10 / 10–12 cm. The цомбон cuff is drafted on the sleeve width + 2 cm each side, 6 cm sides, 12–15 cm high.
  Hem with a waist seam: gathered or pleated, «20 см өргөсгөнө». Transcribe exactly before building.
- **p.100–107:** дан дээл, цамц and хүрэм variants (А–А1 = 8 cm, А1–А2 = 9.5 cm, 3 cm curve offsets; vest С1–С2 = 11 cm).
  These use the Western base blocks, not this deel block.

## 5. Cutting (DT9 p.26, p.30; DT11 p.108–109)

DT11 table 33, fabric needed:

| Method | Formula | Width | Length |
|---|---|---|---|
| Ухаж эсгэх | Уд × 2 + 10 | 140 cm | 2.6–3 m |
| Зөрүүлдэж эсгэх | (Уд + 25) × 3 | 75 cm | 3.5–4.5 m |
| Голлож (гүйлгэж) эсгэх | Уд × 4 + 60 | 70 cm | 5–6 m |
| Залгаа ханцуйтай | Уд + Ух + 20 / (Уд + Ух) × 2 + 20 | 140 / 70 cm | 2–2.2 / 4–4.5 m |

- **Ухаж эсгэх (1.4–1.5 m fabric):** fold with selvedges matched, sleeves meeting; or fold the selvedges to four layers with the
  block's centre on the selvedge. Cut the энгэр, collar and facings (хажлага) from the underarm scoop.
- **Зөрүүлдэж:** sleeves pieced on 70–75 cm fabric, whole on 120–150 cm. Patterned cloth: fold so the pattern is symmetric at the
  shoulder and matches at the energ and back centre.
- **Голлож:** fold in four, one side longer than the deel; the inner front (дотоод энгэр) is cut single from the extra.

## 6. Баривч, the infant's deel (DT9 Fig. 2.8–2.10, p.30–31; 0.5–1 years)

Fixed pattern in cm, **seam allowance included**. Drafted on two 40 × 50 cm sheets. Pieces: 1 их бие, 2 энгэр, 3 зах,
4 neck template.

| Dimension | cm |
|---|---|
| Sleeve span from centre / sleeve end | 36 / 13 |
| Length / hem from centre / chest at underarm | 42 / 21 / 17 |
| Underarm depth on the side line | 15 |
| Энгэр depth / width | 5.5 / 9 |
| Энгэр curve offsets / underarm marks | 2, 3.5, 3 / 2, 3 |
| Collar, full length × height | 23 × 3.5 (front marks 1, 1, 0.5, 7) |
| Neck template | R = 3, front 1 cm deeper |

Cut from 1 m of fabric: fold on the crosswise grain with selvedges matched, cut double; the энгэр single, collar and facings
from what is left.

Sewing, **1 cm from the edge** (p.31):
1. Back centre and энгэр centre, from the hem up; press open.
2. Lining cut on the outer and seamed.
3. Hems, sides, inner энгэр centre and hem joined.
4. Turned through the open collar edge (slash the underarm curve).
5. Quilted 2.5 cm in from the edges, rows 10 cm apart.
6. Collar faced, turned, set with the template.
7. Bound with tape; buttons and loops added.

DT11 p.109 sews the adult deel «by the баривч method».

## 7. Small rules elsewhere in DT9

- Facing (хажлага) width 6–8 cm (p.27).
- Loop strip 0.8–1 cm longer than the button strip; strip ends turned 0.5–0.6 cm (p.28).
- Machine seams (нэгтгэх, хагалах, унагаах, хүрээ гаргах), hand stitches (хавах, нөхөх, шаглах, шидэх) and interfacing (цаваг,
  жонхуу paste: 100 g water, 50 g flour, ½ tsp sugar) are on p.26.

## 8. Open questions (see `deel.md` §3, decisions D-26…D-28, D-41)

- Whether the adult block's lines already include the 1 cm seam.
- Whether only the front quarter or one front alone is 1 cm deeper at the neck.
- DT9's «Тч/4+1» read as Тх/4 + 1.
