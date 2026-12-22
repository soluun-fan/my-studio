# Дээлний суурь эсгүүр, traditional deel base block

**Sources (the method in code):**

- **DT9:** Г.Чулуунаа, Д.Сэрээтэрдорж нар, «Дизайн технологи IX», 9-р ангийн сурах бичиг, 5-р хэвлэл, УБ 2022.
  Measurements table 2.3 and Fig. 2.2 «Дээлийн эсгүүр байгуулах», p.25; edging and facings p.26–27; knot buttons p.28; sewing
  rules p.30–31. Owner's copy: `~/Desktop/uran-sources/09_design_technology.pdf` (outside git; PDF page = book page − 1).
- **DT11:** Д.Сэрээтэрдорж, Г.Чулуунаа нар, «Дизайн зураг зүй, технологи XI», 11-р ангийн сурах бичиг, 3-р хэвлэл, УБ 2023.
  Fig. 2.1.1 (the same block, redrawn in vector art; p.97), Fig. 2.1.2 (энгэр and sleeve variants, neck templates; p.98), cuffs
  p.99 (`deel-cuffs.md`), cutting p.108–109, edging p.110–111, pieces and sewing order p.112.
  Owner's copy: `~/Desktop/uran-sources/11_design_zurag_zui.pdf`.

Code cites them as `// DT9 p.25`, `// DT11 p.97`. DT11 repeats the DT9 block and widens three ranges (C–C3, the first энгэр
offset, the hem flare); where the books differ, the value used lies inside both. The earlier source, Oyunjargal Dash's video
(OYU), is transcribed in `deel-oyu.md`; only the hip check and the fitted-waist option still come from it (§4).

**Cross-checks (owner, 2026-12-11 and 2026-12-21):** the Цахим Бурда «Монгол дээл» chart and a slide redrawing DT9 Fig. 2.2 agree
step for step. The owner's screenshots of the Medle lesson «Баривчийн эсгүүр» (2026-12-21) show an older printing of Fig. 2.2:
Тц/4 + 5, A–З 8–12 cm, энгэр offsets 4 / 7 / 5 cm, hem 8–10 cm out; the current printing's values lie in or next to those ranges.
Its worked example (36 × 42 cm, collar 23 cm, R = 3) is the infant's баривч, not this block.

**Owner's chart (2026-12-11), used:** a hand-drawn chart adds room С3 = 3–5 cm to the wrist: sleeve end A2–D = Тбуг + С3 and
underarm A1–C = Тбуг + С3 + 5 cm. It is the option `sleeveEase` (0–5 cm, default 4; 0 gives the textbooks exactly).

## 1. Measurements (DT9 table 2.3, p.25)

| Code | Measurement | How it is taken |
|---|---|---|
| Тх | Хүзүүний тойрог (neck) | Round the neck through the collarbone points and the base-of-neck point |
| Тц (Тч) | Цээжний тойрог (bust) | Over the bust points and shoulder blades, under the arms |
| Тбуг | Бугуйн тойрог (wrist) | Round the wrist through the wrist point |
| Уд | Дээлийн урт (length) | From the nape (хүзүү сээрний уулзвар цэг) down to the deel's length |
| Ух | Ханцуйн урт (sleeve) | From the nape, over the shoulder point, to the base of the thumb |

Because Ух starts at the nape, A–A2 is laid off from A on the centre line. Hip is not used by the books; it is kept for the
hip check (§4).

## 2. The block (DT9 Fig. 2.2, DT11 Fig. 2.1.1)

One quarter: A–B the centre, A–A2 the shoulder fold (front and back one piece folded over the shoulder). The books draw it with
the centre on the right; code coordinates: A = (0, 0), x towards the side and sleeve, y down.

1. **A–B = Уд.** 2. **A–A2 = Ух** along the shoulder fold.
3. **A–A1 = Тц/4 + 3–6 cm**, square down from A1 to the hem (side line). Maker's choice; demo 5 cm.
4. **A1–C = Тбуг + 5 cm** down the side line; + С3 with the owner's chart.
5. **A2–D = Тбуг**, square down from A2 (sleeve end, on the folded sleeve: the opening is twice it); + С3. Join D–C.
6. **Underarm curve.** C–C1 = 7 cm along C–D; C–C2 = 6 cm down the side line; C–C3 = 2 cm (DT9), 2–3 cm (DT11) towards the
   middle of C1–C2. Curve C1–C3–C2.
7. **Hem.** The side seam ends 6–10 cm (DT9), 6–12 cm (DT11) out from the side line, 1.5 cm above the hem line (H). Join C2–H
   straight. The hem runs straight from B to the middle of its width, then curves up to H (DT11's two dashed halves).
8. **Энгэр start.** A–З = Тх/4 + 1 cm down the centre (DT11 prints Тх; DT9's raster prints a letter that reads as Тч).
9. **Энгэр width.** З–З1 = Тх/4 + 2 cm, square out from З (the outline steps out horizontally here).
10. **Энгэр curve.** Divide the chord З1–C2 in four; square off it towards the centre and hem: 4.5 cm (DT9), 4.5–5.5 cm (DT11);
    7 cm; 5 cm (from З1 towards C2). It leaves З1 at 90° to З–З1 and meets C2 at 90° to the side line (both marked 90° in DT11).
11. **Neck template (захны ухлаадасны хэв).** A circle of radius Тх/8 on the crossing of the centre line and the shoulder fold;
    its front quarter swung 1 cm deeper at the centre. The back takes the circle, the fronts the deeper quarter.
12. **Collar (босоо зах), half, cut on the back fold.** Тх/2 long, Тх/10 + 1 cm high at the back. The base rises from the middle
    of its length to 1 cm at the front end; the top front corner is rounded 1.5 cm each way.

Ours where the books are silent (decisions): the curves' exact shapes (D-26…D-28), the template taken as the neck's cutting line
and sewn 1 cm in, and the collar made exactly as long as that sewing line, within 0–3 mm of Тх/2 for necks 34–36 cm (§3).

## 3. Seam allowance

The books sew 1 cm from the edge (DT9 p.30–31; DT11 p.109 «by the баривч method») but do not say whether the block's lines
include it. The neck points that way: a cut circle of radius Тх/8 is only about Тх round when sewn 1 cm in. Edged edges are bound
with a bias strip sewn 0.5 cm onto the cloth (DT11 p.110), backed by a facing (DT9 p.27). VERIFY(pattern-maker).

## 4. Kept from OYU (not in the textbooks)

Waist and hip lines (guides only), the hip check (block ≥ hip ÷ 4 + 1 cm at the hip line) and the fitted-waist option
(1 cm in at the waist). See `deel-oyu.md`.

## 5. In the books, not drafted (2026-12-23 check)

- **Side slits (оноо), DT11 p.98 Fig. 2.1.2:** 30–40 cm up the side seam from the hem, drawn on the энгэр/sleeve variants figure.
- **Энгэр and sleeve variants, DT11 p.98:** мөөрөлжин, дөрвөлжин, догол, ташуу энгэр (5–6 cm «амьсгал», 6–8 cm, 2 cm, 1 cm marks);
  бачуу sleeve, sleeve narrowed to Тбуг/2 + 1 at the end; round, square and lay-down collars with their own neck templates
  (R = Тх/8 + 1 with 6–8 cm; R = collar length / 8).
- **Knot buttons, DT11 p.112 Fig. 2.1.27 Б:** drawn (not measured): two on the энгэр by the collar, one at the underarm end of the
  энгэр, two down the side seam about the waist. Uran's marks (D-74) follow that layout.
- DT11 p.101–107 «дан дээл» is drafted from the shoulder-seamed bodice block («мөртэй хувцасны суурь үлгэр»): another garment.
- **Sewing order, DT11 p.110–112 and DT9 p.26–31:** transcribed in `deel-sewing.md`, built as the studio's steps (D-94).
- DT11 p.112 Fig. 2.1.25 lists a deel cut in eleven pieces (back 2, sleeves 2, separate энгэр pieces): another cutting method.

The infant баривч (DT9 p.22, p.30) is a fixed cm pattern, not this block. The Aldrich books in the folder (women's 5th ed.,
menswear) have no deel; «Patternmaking for Fashion Design» is not used (licence).
