# Jersey blocks: tee, easy tee, track suit / hoodie; raglan; hoods; polo collar

**Source:** ALD (Women's Wear 5th ed.) p.150–151 (blocks, raglan), p.154–155 (track suit top, fleece jacket), p.157 (hoods),
p.72 ref. 7 (polo collar), p.40 ref. 6 (placket). Restated in our own words; book point numbers kept as IDs. Flat cutting, no
darts. For knits only: the dress engine refuses knits (SPEC §2.3), so these belong to the tee studio (`src/lib/pattern`).

The menswear tee (ALDM ch.2) is in `knit-tee.md`; this file is the women's draft.

One draft, three fittings. Values are written **basic (easy) (track suit)**:
1. basic tee: body measurements, no ease;
2. easy tee / top / dress: 2 cm ease (the book's illustration);
3. track suit / fleece / **hoodie**: 4 cm ease.

## Measurements

bust (88), nape to waist (41), armscye depth (21), back width (34.4), neck size (37), sleeve length **jersey** (54.5, p.12–13).

## Body (back and front are the same piece except the front neck)

| Step | Rule |
|---|---|
| 0–1 | nape to waist; square across. 0–2 = finished length; square across. |
| 0–3 | armscye depth (+0) (+1) (+4.5); square across. 0–4 = (0–3)/2; 0–5 = (0–4)/4; square across both. |
| 0–6 | neck/5 (+0) (+0.25) (+1) across; square up. 6–7 = 1; back neck curve 0–7. |
| 3–8 | back width/2 (+0) (+0.5) (+3.5); square up to 9 (line from 4) and 10 (line from 5). |
| 10–11 | 0.5 (0.5) (1.5) outwards; shoulder 7–11. |
| 3–12 | bust/4 (+0) (+2) (+4.5); square down to 13 on the hem: the side seam. |
| Armscye | 11 → 9 → 12. |
| Front neck | 14 on the centre line, neck/5 − 1.5 (− 1.5) (− 0.5) below 0; front neck curve 7–14. The text says "9–14", but the p.151 diagram puts 14 on the centre line between 5 and 4: 0–14 (checked against the diagram, 2026-12-17). |

## Sleeve

| Step | Rule |
|---|---|
| 15–16 | (0–3)/2 + 1 down the centre (fold) line. |
| 15–17 | jersey sleeve length + 2 (+3) (+5); square across. |
| 15–18 | the straight distance 11–12 on the body + 1.5 (+2) (+2), from 15 to the line from 16; square down to 19. |
| Head | 18–20 = (18–15)/3; hollow 0.6 on 18–20, raise 1.75 on 20–15. |
| 19–21 | (17–19)/3; underarm seam 18–21. |
| Short sleeve | 15–22 = length; square across to 23; 23–24 about 2 (2.5) (not used); seam 18–24. |

## Raglan (p.150)

Body: drop the armscye between 9 and 12. 12–25 = the sleeve's 18–20, the line curved in 0.75. 7–26 = 3 along the neckline
(the p.151 diagram puts 26 on the neck curve just below 7, back and front; checked 2026-12-17). Join 25–26; cut the shoulder section away.
Sleeve: whole (both halves); extend its centre line; lines 3 each side of it; 20–27 = back 25–26, 20–28 = front 25–26, each
from 20 to its line; curve 27–28 (neck edge).

## Track suit top / hoodie (p.154, ref. 3): track suit fitting

Shorten by the rib depth. Widen the neck 1 at the shoulder, lower the front neck 1. Move a 3 cm strip from the front shoulder
to the back. Back yoke optional. Front pocket (kangaroo shape in the diagram) and facing line; the zip front reduces CF by half
the zip width. Sleeve: reverse the front half on the centre line, hollow the front head 0.7, shorten by the rib depth. Hood:
the simple hood on the new neckline.
Fleece jacket, raglan (ref. 4): the raglan above with the lines curved out 0.7; sleeve raglan lines hollowed 0.5; open the
sleeve along 1–2 (1 at body point 25, 2 five cm from the underarm) about 2.5 to 3; collar: straight rib collar ⅔ of the neck.

## Hoods (p.157): measure the new (lowered, widened) neckline first

**Simple hood** (centre fold or seam): 0–1 = ¾ nape-to-waist + 4; square out. 1–2 = 6; square out. From 1, a line as long as
the whole half neckline (front + back) to the line from 2: point 3; square up to 4. 1–5 = back neckline. Neck curve: raise 0.5
on 1–5, lower 1 on 5–3. 0–6 = (0–4)/2; 0–7 = (0–1)/4 + 2; 7–8 = 2. Head curve 1, 8, 6, 4. Extend the front edge about 4 (facing).

**Gusseted hood:** 0–1 = ¾ nape-to-waist + 6. 1–2 = half neckline; square up to 3. 2–4 = 3.5; join 1–4. 1–5 = back neckline;
raise 0.5 on 1–5, lower 1 on 5–4. 3–6 = (0–3)/5; square down to 7. 0–8 = (0–6)/2; 0–9 = (0–1)/4 + 2; 9–10 = 3; 6–11 = 2;
11–12 = 2. Head curve 1, 10, 8, 12. 6–13 = (6–7)/2; 4–14 = 7; front curve 12, 13, 14. Buttonstand, studs, facing.
Gusset: rectangle, length = the hood's head curve, width 6; 0–2 = (0–1)/3, across to 3; 2–4 and 3–5 = 1.5 out; curve the sides.

## Polo: collar and placket

Polo collar (p.72 ref. 7): rectangle, length = full neck, depth = 4 × the finished fall; mark CF, fold line and roll lines; cut
on the cross in wovens (rib or self-knit for a polo). Placket: ALD Women's Wear has none, but ALDM ch.3 ref. 2 does (front gusset 10 × 3, placket piece 12 × 10 folded, rib collar
and cuffs): see `mens-casual.md`. For a women's polo, using it on this block is a recorded decision (D-n).
