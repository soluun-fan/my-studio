# Дээлний суурь эсгүүр, traditional deel base block

**Sources (the method in code):**

- **DT9:** Г.Чулуунаа, Д.Сэрээтэрдорж нар, «Дизайн технологи IX», 9-р ангийн сурах бичиг, 5-р хэвлэл, УБ 2022.
  Measurements table 2.3 and Fig. 2.2 «Дээлийн эсгүүр байгуулах», p.25; sewing rules p.30–31.
- **DT11:** Д.Сэрээтэрдорж, Г.Чулуунаа нар, «Дизайн зураг зүй, технологи XI», 11-р ангийн сурах бичиг, 3-р хэвлэл, УБ 2023.
  Fig. 2.1.1 (the same block, redrawn; p.97), Fig. 2.1.2 (neck templates, p.98), cutting methods p.108–109.

Everything else the two books say about the deel (variants, cuffs, cutting, fabric amounts, the infant баривч) is in
`deel-textbooks.md`.

Code cites them as `// DT9 p.25`, `// DT11 p.97`. DT11 repeats the DT9 block and refines three ranges (C–C3, the first энгэр
offset, the hem flare); where the books differ, the value used lies inside both. Read on 2026-12-10 from the books' figures; the
DT11 figure is vector art, so its curve shapes were measured from the file.

**Cross-checks (owner, 2026-12-11):** two drawings sent by the owner agree with this block step for step: the Цахим Бурда
«Монгол дээл» chart (Тч/4+3~6, Тх/4+2, Тх/4+1, Т буг+5, 7/2/6 cm underarm, 4.5/7/5 cm энгэр, R = Тх/8 with 1 cm, collar
Тх/2 × Тх/10+1 with a 1.5 cm corner, hem 6–10 cm out and 1.5 cm up) and a slide «Монгол дээлний зохион бүтээлт» redrawing
DT9 Fig. 2.2. No code change came from them. A third drawing, «Хүүхдийн дээл хэмжээ 1 нас» (68–80 cm tall, fixed cm: length
46, chest quarter 17, hem quarter 22, sleeve 35, sleeve end 10, underarm 14, underarm curve 4 × 3 cm, hem 1 cm up, inner front
hem 3 cm up, 1 cm seam allowance added), is a child's size and is not implemented: the owner chose the adult block only.

**Owner's chart (2026-12-11), used:** a hand-drawn deel chart adds room С3 = 3–5 cm to the wrist: sleeve end A2–D = Тбуг + С3
and underarm A1–C = Тбуг + С3 + 5 cm (the textbooks use Тбуг and Тбуг + 5). It is the option `sleeveEase` (0–5 cm, default 4;
0 gives the textbooks). Its other values agree with the block: Тц/4 + 5, энгэр width Тх/4 + 2–3, энгэр start 10–12 cm by the
neck, hem Тц/4 + 5 + 8–10 cm, neck circle with the 1 cm front drop, collar rising 1 cm at the front.

**Earlier source (OYU):** Oyunjargal Dash, «Уламжлалт эмэгтэй дээлний эсгүүр хийх арга», YouTube,
https://www.youtube.com/watch?v=JrWvaJYjxq8. The block was drafted from it until 2026-12-10; the textbooks replace it. Only the
fitted-waist option and the hip check (not in the textbooks) still come from it (§4).

**Баривч is not this block.** In DT9 (p.22, p.30 Fig. 2.8) баривч is the infant's wrap deel for 0.5–1 year: a fixed pattern in
cm (36 × 42 cm, collar 23 × 3.5 cm, neck template R = 3 cm) with seam allowance already included. It is not drafted from
measurements and is not implemented.

## 1. Measurements (DT9 table 2.3, p.25)

| Code | Measurement | How it is taken |
|---|---|---|
| Тх | Хүзүүний тойрог (neck) | Round the neck through the collarbone points and the base-of-neck point |
| Тч (Тц) | Цээжний тойрог (bust) | Over the bust points and shoulder blades, under the arms |
| Тбуг | Бугуйн тойрог (wrist) | Round the wrist through the wrist point |
| Уд | Дээлийн урт (length) | From the nape (хүзүү сээрний уулзвар цэг) down to the deel's length |
| Ух | Ханцуйн урт (sleeve) | From the nape, over the shoulder point, to the base of the thumb |

Because Ух starts at the nape, A–A2 is laid off from A on the centre line. Hip (Тө) is not used by the textbooks; it is kept
for the hip check (§4).

## 2. The block (DT9 Fig. 2.2, DT11 Fig. 2.1.1)

One quarter is drawn: A–B is the centre, A–A2 the shoulder fold (front and back are one piece folded over the shoulder; with
«ухаж эсгэх» the centre lies on the selvedges and is seamed). Code coordinates: A = (0, 0), x towards the side and sleeve, y down.

1. **A–B = Уд.** No addition.
2. **A–A2 = Ух** along the shoulder fold.
3. **A–A1 = Тч/4 + 3–6 cm**, square down from A1 to the hem (side line). Maker's choice; demo 5 cm.
4. **A1–C = Тбуг + 5 cm** down the side line (underarm); + С3 with the owner's chart.
5. **A2–D = Тбуг**, square down from A2 (sleeve end); + С3 with the owner's chart. Join D–C (sleeve underarm line).
6. **Underarm curve.** C–C1 = 7 cm along C–D; C–C2 = 6 cm down the side line; C–C3 = 2 cm (DT9), 2–3 cm (DT11) towards the
   middle of C1–C2. Curve C1–C3–C2.
7. **Hem.** Square out from B. The side seam ends 6–10 cm (DT9), 6–12 cm (DT11) out from the side line, **1.5 cm above the hem
   line** (H). Join C2–H. The hem runs straight from B to the middle of the hem width and then curves up to H (DT11; DT9 draws
   the rise from the side line).
8. **Энгэр start.** A–З = Тх/4 + 1 cm down the centre. DT9's figure prints «Тч/4+1» here; DT11's vector figure prints «Тх/4+1»,
   and the drawing's proportions match Тх, so Тх is used.
9. **Энгэр width.** З–З1 = Тх/4 + 2 cm, square out from З.
10. **Энгэр curve.** Join the chord З1–C2 and divide it in four. At the quarter points, square off it towards the centre and
    hem: 4.5 cm (DT9), 4.5–5.5 cm (DT11); 7 cm; 5 cm (from З1 towards C2). The curve leaves З1 at 90° to З–З1 and meets C2 at
    90° to the side line. Above З, the outer front's edge runs up the centre line to the neck.
11. **Neck (захны ухлаадасны хэв).** A template: a circle of radius **Тх/8** centred on A (the crossing of the centre line and the
    shoulder fold), its front quarter swung out so that it is **1 cm deeper at the centre**. The back neck is the circle; both
    fronts take the deeper quarter (the figure draws the swung quarter on the block's own front quadrant). For a high stand
    collar DT11 gives R = collar length / 8, the same value here since the collar is Тх long.
12. **Collar (босоо зах), half, cut on the back fold.** Тх/2 long, Тх/10 + 1 cm high at the back. The base rises in a straight
    line from the middle of its length to 1 cm at the front end; the top front corner is rounded 1.5 cm each way.
    **In code (2026-12-11, owner asked for a professional collar):** the base is made exactly as long as the neckline's sewing
    line (§3: the template sewn 1 cm in), which is within 2–10 mm of Тх/2 for necks 32–44 cm, so the collar sews on without
    easing; the rise is a curve leaving the straight half without a corner (4 segments, < 0.2 mm from a true curve); a shoulder
    notch sits the back neck's length along the base; the grain runs parallel to the back-centre fold (a fold lies on the
    grain). Cut 2 (outer, inner) + 1 interfacing (жийргэвч) at the finished size for the outer. The interfacing and the notch
    are ordinary dressmaking practice, not from the books. VERIFY(pattern-maker).

## 3. Seam allowance

DT9 says the баривч pattern includes its seam allowance and is sewn 1 cm from the edge (p.30–31); DT11 sews the deel «by the
баривч method» (p.109) and cuts by drawing the block on the cloth (p.108–109). Neither book says whether the adult block's lines
already include that 1 cm. The neck points that way: a cut circle of radius Тх/8 is about 0.79 × Тх round, and only sewn 1 cm in
(radius Тх/8 + 1) does it match the Тх-long collar. The block is drawn as the books draw it, with no allowance added.
VERIFY(pattern-maker).

**Neckline in code (2026-12-11):** the template's line is the cutting line of the neck; the sewing line is 1 cm into the cloth
(`deelNeckSeam`, `DEEL_RULES.neckSewnIn`). Before, the template was taken as the sewing line with 1 cm more cut into the hole,
which left a neckline about 30 cm round for a 36 cm neck against a 36 cm collar.

## 4. Kept from OYU (not in the textbooks)

- **Waist and hip lines** (guides only): waist 40–43 cm below A, hip 23–24 cm below the waist.
- **Hip check:** at the hip line the block must be at least hip ÷ 4 + 1 cm wide (OYU 5:20–5:39).
- **Fitted waist option** («бүсэлхий бариу», off by default): 1 cm in at the waist, curving back to the side line at the hip
  line (OYU 6:05–6:43).

## 4b. Piece layout (ours, for the generator's preview)

`deelGarmentPieces` unfolds the quarter into what is cut: the back (both halves, back neck), the outer front (its own half
plus the энгэр flap bounded by step 10's curve, out to the far side seam), the inner front (one quarter) and the collar
(both halves). No new drafting: every line is the block's. Photo-driven choices stay inside the books' ranges: hem flare
6 cm (straight) or 10 cm (A-line) of DT9's 6–10 cm. A straight band cuff seen in the photo is drawn as a band the sleeve
end's width × `cuffBandDepth` (10 cm, folded): **our assumption** until DT11's cuffs are transcribed. VERIFY(pattern-maker).

## 5. Not in these sources

The cuff (нударга), buttons and loops (товч, шилбэ, гогцоо), facings (хажлага), side slits and the sash: `TODO(pattern-maker)`.
DT11 also gives modelled variants of the block (Fig. 2.1.2–2.1.5: other энгэр shapes, round and square collars, a set-in
sleeve); they are not implemented.

## 6. Studio guide (text only, not drafted)

The studio's «Дээлийн гарын авлага» (`DeelGuide`) explains measuring (DT9 table 2.3), drawing a cuff by hand and the sewing
order (DT9 p.27–31, DT11 p.108–109) in plain words. Its cuff steps come from withBolornaran, «Нударга бэлтгэх заавар парт 2»,
YouTube, https://www.youtube.com/watch?v=F7OoP4Mj1RE (her own numbers, she says, to adjust by eye). They are instructions for
paper, not geometry: the engine still draws no cuff (§5).
