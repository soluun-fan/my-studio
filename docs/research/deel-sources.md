# Deel: sources beyond the one video, and what each gives (PA-R, 2026-12-18)

For: whoever builds L9 (the deel) and P1 (deel from a photo). Owner asked how to make the deel accurately.
`docs/drafting/deel.md` rests on one YouTube lesson (OYU) with open `VERIFY` points and no allowances, cuff, buttons,
slits, sash or lining. This note lists what the web gives, in our own words with links. Nothing here is drafting maths to
code yet: a rule goes into `docs/drafting/` only from a source we have read whole (CLAUDE.md, drafting rules).

## 1. The authority to get: Б.Дунгаамаа, «Монгол дээлийн зохион бүтээлт»

- Б.Дунгаамаа defended a dissertation on the Mongolian deel (2004), built the **«Дээл 1.0»** drafting program from it and is a
  consulting professor at ШУТИС (Industrial Design and Technology school). Her book «Монгол дээлийн зохион бүтээлт» was
  launched at ШУТИС ([news.mn](https://news.mn/r/2609944/), [mglnews interview](http://www.mglnews.mn/content/read/21174.htm)).
- Her method, «цогц арга», as described by [huree.mn](https://huree.mn/%D0%BC%D0%BE%D0%BD%D0%B3%D0%BE%D0%BB-%D0%B4%D1%8D%D1%8D%D0%BB%D0%BD%D0%B8%D0%B9-%D1%8D%D1%81%D0%B3%D2%AF%D2%AF%D1%80-%D1%85%D0%B8%D0%B9%D1%85-%D0%B0%D1%80%D0%B3%D0%B0/):
  **21 body measurements** from a Mongolian body standard; **18 garment sizes each** for men and women; a base pattern of
  **46 construction segments and 36 points**; the program draws the collar, энгэр and armhole shapes and prints 1:1, 1:2 or on
  A4 sheets. That is exactly what our engine needs (sized, men and women, collar and энгэр included).
- **Owner:** buy the book (ШУТИС or a UB bookshop) and photograph the drafting chapters; or contact ШУТИС's design school.
  With it, `deel.md` can be rewritten from a citable source, men's deel included. Older reference:
  М.Цэрэнханд, С.Нямсүрэн, «Монгол үндэсний хувцас» (УБ, 2000).

## 2. A vocational college's sewing lessons (uptc-oydol.blogspot.com)

[Дээл эсгэх аргуудыг судлах](https://uptc-oydol.blogspot.com/2020/02/blog-post_11.html) names **five ways to lay a deel on the
cloth**, chosen by the cloth's width and length (a cutting-layout question, i.e. yardage, not the pattern shape):

| Method | Cloth | Note |
|---|---|---|
| Голлож / гүйлгэж эсгэх | 40–50 cm narrow or 70 cm wide, ≤ 5.5 m (men's) | folded in four; inner энгэр pieced if short |
| Ухаж эсгэх | 2.60–2.80 m, over 1.40 m wide | underarm cut-out reused for the outer энгэр and facings |
| Зөрүүлдэж эсгэх | 70–80 cm wide | folded in three; 1.40 m cloth takes two deels; match the print at shoulder, энгэр, hips, collar |
| Ташаалдаж эсгэх | 50 cm wide, 4.0 m | a vertical gusset (босоо оруулга) inserted at the hip |
| Хүү энгэр оруулж эсгэх | under 3.2 m | both энгэр pieced; the join hidden under the sash (women's, children's) |

Also there: inner энгэр allowance 1.5–2.0 cm on the body join and 0.7 cm on its outer edges; collar length on the cross grain,
height on the lengthwise grain; piping (цав) in the outer collar; symmetric motifs at both collar ends. Binding (эмжээр):
0.7 cm finished, sewn with 0.3 cm to the body and 0.3 cm to the facing (huree.mn). Interfacing (цаваг / наалт) at the
collar, энгэр, hips and sleeve ends, to shape and stop stretch. The college's button-knot lesson
([товч зангидах](https://uptc-oydol.blogspot.com/2020/12/blog-post_22.html)) is photos only.

Closures (secondary sources, to check against the book): knot buttons (товч) on loops (гогцоо, шилбэ of braid): at the collar,
pairs down the энгэр, under the arm and at the hip. Cuffs (нударга): sewn on or cut in one with the sleeve; worn mostly by
older people (itoim.mn, Үзэмчин notes).

## 3. A measured historical deel (proportions only)

Chuluun, Bayanzul, Palamkhan (2024), «Ikh Nart» Mongol-Empire deel reconstruction,
[Mongolian Journal of Arts and Culture 25(49)](https://www.mongoliajol.info/index.php/MJAC/article/view/3826). Table 1
(half widths): length 120, sleeve (back neck to cuff) 102, back neck to waist 45, to hip 51, waist 25 back / 27 front,
hip 27 / 29, sleeve end 14 (folded), collar height 9 cm; diagonal double-layer overlap; snug waist, roomy underarm, long
narrow sleeves; a 20.5 cm band of four outer loops at the waist. A 13th–14th-century garment: a sanity check for
proportions, not a modern block.

## 4. A deel-like robe in CLO 3D: lessons for our engine

Shi et al. 2023, «Digital Inheritance of Traditional Mongolian Robes of the Nayman Tribe»,
[Fibres and Textiles in Eastern Europe 31(6)](https://reference-global.com/article/10.2478/ftee-2023-0049). Pattern in a CAD
program, sewn in CLO3D on a scanned body. Their problems are ours (`deel-3d` branch, D-29–D-31):

- **Sleeve cut in one with the body:** the piece can't be placed round the body in one go. They laid it flat at the neck,
  sewed the centre lines first, then put it on the body. (Our C6 arrangement points and sewing order could do the same.)
- **Double layers (lining, inner энгэр):** many pieces jammed and passed through the body; sewing the hem inserts and gores
  first, then cloning the lining layer, fixed it.
- **Padding:** pressure 4 with 2 mm extra thickness gave quilted wadding (we have D7 pressure and D3 thickness).
- **Knot buttons:** CLO has no knot button; a small cloth piece stood in (our G1 buttons can do better).
- No accuracy numbers: they compared by eye only. We should measure ours (garment POMs against the drafted pattern).

## 5. Suggested order

1. Owner: get Дунгаамаа's book (and the 9th/11th grade textbook pages); photos into `~/uran-sources/deel/` (outside git).
2. Rewrite `deel.md` from the book: measurements, sizes, men's and women's blocks, collar, энгэр, cuff, allowances.
3. Sew one calico deel from our 1:1 print; record each misfit as a D-n decision and a test.
4. 3D (L9): sewing order as §4 (centre lines flat first), inner энгэр on a lower layer, collar with Strengthen / fold angle,
   sash as a strip, knot buttons with G1.
