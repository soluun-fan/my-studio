# Дээл оёх дараалал, the deel's sewing order (DT11 p.110–112, DT9 p.26–31, read 2026-12-23)

Sources as in `deel.md`: DT11 «Дизайн зураг зүй, технологи XI» and DT9 «Дизайн технологи IX» (owner's copies in
`~/Desktop/uran-sources/`, outside git; DT9's PDF page = book page − 1). This page transcribes what the books say about sewing
the deel and marks what Uran adds. Code: `deelSewingSteps` (studio) with the texts `deelStepsText` (mn, en); decision D-94.
`VERIFY(pattern-maker)` marks a reading or a gap a deel maker should confirm.

## 1. What the books give

**DT11 p.112 «Оёх технологи»** (the project deel «залгаа ханцуйтай, тойруу зах, ташуу энгэртэй дан дээл», p.111), five steps:

1. Join the body's back, the энгэр's centre and the shoulder parts; press.
2. Edge (эмжих) the collar and the sleeves; sew the facings (хажлага).
3. Fold the deel right sides together as drawn (Fig. 2.1.26 A); sew the underarm and side (суга ташаа) through both layers and
   finish the seam edges (захалж хэрнэ).
4. Turn it to the right side and press.
5. Sew the collar onto the finished deel. Stitch round by hand (хүрээлж хавна). Sew on the knot buttons and loops (товч, шилбэ)
   (Fig. 2.1.27 Б, the collar's edging drawn as a detail «Зах эмжих»).

Fig. 2.1.25 lists that deel cut in eleven pieces (back 2, энгэр, outer and inner энгэр, collar, sleeves 2, sleeve facings 2,
the энгэр's facing, back and front hem facings 2, the inner front's hem facing, collar lining).

**DT11 p.110 «Эмжээрийн төрөл, түүнийг оёх технологи»:** the edging (эмжээр) is cut on the 45° bias, or along the print on a
printed cloth. Its cut width is А + Б + В = 0.5 + 0.5 + 1 = 2 cm: 0.5 cm sewn onto the cloth, 0.5 cm showing on the garment, 1 cm
sewn together with the facing. It is sewn an even distance from the edge. Kinds: one, two and three edgings (нэг, хоёр, гурав
эмжих), edged on one or both sides (хашиж), clamped (хавчиж: no interfacing), with a piping (хошмог). **DT11 p.111 Fig. 2.1.24**
draws each kind's layers (өнгө, эмжээр, наалт, хажлага, дотор) with numbered stitching lines; the numbers' order is too small to
read stitch by stitch: VERIFY(pattern-maker).

**DT9 p.26 (table, repeated in DT11 p.109 table 34)** groups the work: edging (stick the interfacing цаваг, make the edging, edge,
make and sew the facings); joining (join the shell, cut and sew the lining, join shell and lining, turn out (сугалах), make and
attach the collar, хавах); knot buttons (make the loops, knot the buttons, sew them on). Цаваг: a flour paste (жонхуу) or fusible
interfacing, 3–4 layers, «to give the edged part body and keep it from stretching».

**DT9 p.28:** a loop strip is cut 0.8–1 cm longer than its button's. Mark the place; lay the cord facing away from the mark and
backstitch its end 0.5–0.6 cm (а); fold the free end in, backstitch, turn the cord over (б); trim the ends even, hold them together
and whipstitch (хөвөрдөж) (в); backstitch the first and last stitches. The cord (шилбэ) is a narrow bias strip stitched round
(эмхэрдэх) over a thick thread core (шилбэний гол); a сампин is that cord knotted (Fig. 2.6).

**DT9 p.30 table 2.7, «дан дээл»:** cut the shell, sew the shell, make and sew the facings, attach the collar, decorate.
**DT9 p.31 (the баривч, the same method):** sew 1 cm from the edge; sew centre seams from the hem up and press them open; collar:
sewn right sides together, turned and pressed, its right side basted to the neck, sewn along the basting, the basting pulled out,
the inner collar slipstitched (нөхөх); хавах 2.5 cm from the edges. A deel sewn with a band (тууз) instead of edging is allowed.

## 2. Uran's order (`deelSewingSteps`)

Uran's deel is cut in one on the cloth folded in four (`deel.md` §2): its centre back and shoulders are folds, so DT11 step 1 has
nothing to join and is left out. Edges are bound on their sewing line; the pattern's allowance on a bound edge is trimmed off
first, since the block's lines are the deel's finished edges (Уд, Ух). VERIFY(pattern-maker).

1. **Prepare and cut**, interface the outer collar and the edges to be edged (DT9 p.26); every edging strip on the bias (DT11 p.110).
   Contrast edging (D-75, D-80): the strips from the contrast cloth. A turned-back contrast cuff: the sleeve facings from its cloth.
   Double line: a second set of strips.
2. **Edge the collar** (DT11 step 2): outer and inner collar wrong sides together, front ends and top bound 0.5 + 0.5 + 1 cm.
3. **Sleeve ends**, flat (DT11 step 2): bound and faced; with a wide band or a contrast cuff the facing is turned to the outside
   (DT9 p.27 as D-77 reads it); with the цомбон (D-66) the cuff is sewn on instead. How the цомбон's pointed edge is finished is not
   printed (D-66): VERIFY(pattern-maker).
4. **Underarm and sides** (DT11 steps 3–4): one seam from the sleeve end to the hem, edges finished, turned out and pressed. No side
   slits are drafted (`deel.md` §5), so none are sewn.
5. **Edge the энгэр and hem, face them.** Not placed by DT11, whose step 2 names only the collar and sleeves: Uran puts them after the
   sides because the hem strip runs across the side seams. The inner front's straight centre edge has no strip (D-74 TODO).
   VERIFY(pattern-maker).
6. **Sew on the collar** (DT11 step 5, DT9 p.31 step 6), notches on the back centre and shoulders; its front ends meet edge to edge
   at the centre front, held by the collar's knot with the rounded corners free (D-85).
7. **Хавах** round the edges (DT11 step 5), 2.5 cm in as on the баривч (DT9 p.31): VERIFY(pattern-maker) for a faced deel.
8. **Knot buttons and loops** (DT11 step 5, DT9 p.28), only when the deel has them (`deelButtons`). Which side takes the knot and
   which the loop is not printed: the text says one side and the other. VERIFY(pattern-maker).
9. **The бүс** (D-91's step, Uran's own), when belted.

## 3. Found while transcribing (pattern, not changed here)

- The stand collar prints «CUT 1 ON FOLD» but is outer + inner collar (`deelGarmentPieces` cuts it twice with an interfacing), and
  the sleeve edging prints «CUT 1» though its length is one sleeve end round. The steps say outer and inner collar and «each sleeve
  end»; the labels need fixing in the pattern lane.
- The body's hem (3 cm) and sleeve ends (2 cm) carry allowances although they are bound: see §2's trimming note.
