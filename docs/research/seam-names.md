# Seam names in English and Mongolian (2026-12-16)

These are the labels for the seam list (C4/C5). Every key below was printed by running `designGarment` on `clo-workflow`
(0c7448c) for each variant: tee, dress (straight, flared with sash, gathered, off the shoulder), skirt, trousers and the ruffle
construction study. Nothing is copied by hand from the code. No code was changed.

Mongolian is taken from `docs/research/mongolian-sewing-terms.md`, with its grades:
- **A**: found in a Mongolian sewing text.
- **B**: built from attested words.
- **C**: proposed, with no source.

Until a seamstress confirms them, keep the B and C words in the dictionary only, where they are easy to change.

## Pieces (`GarmentPiece.key`)

| key | en | mn | grade |
|---|---|---|---|
| front | Front | Энгэр | A |
| back | Back | Ар | A |
| sleeveLeft / sleeveRight | Left / right sleeve | Зүүн / баруун ханцуй | A |
| neckband | Neckband | Захны тууз | C |
| armholeBandLeft / armholeBandRight | Left / right armhole band | Зүүн / баруун суганы тууз | C |
| topBand | Top band (off the shoulder) | Дээд тууз | C |
| skirtFront / skirtBack | Skirt front / back | Юбкны энгэр / ар | A |
| pantsFrontLeft / pantsFrontRight | Left / right front leg | Өмдний зүүн / баруун энгэр | B |
| pantsBackLeft / pantsBackRight | Left / right back leg | Өмдний зүүн / баруун ар | B |
| waistband | Waistband | Бүслүүр | C |
| sash | Sash | Бүс | C |
| ruffle | Ruffle | Хуниастай тууз | C |
| free-1, free-2 … | Piece 1, 2 … (drawn by hand) | Хэсэг 1, 2 … | — |

## Edges (`GarmentPiece.edges[].name`)

`Left` / `Right` in a name means the piece's left and right halves as drafted, mirrored on the back. Label them зүүн / баруун
only if lane 1 confirms they are the wearer's sides; otherwise use "1 / 2".

| edge | on | en | mn | grade |
|---|---|---|---|---|
| neckLeft / neckRight | front, back | Neckline | Захны ухлаадас | A |
| neck | front, back (ruffle) | Neckline | Захны ухлаадас | A |
| shoulderLeft / shoulderRight | front, back | Shoulder | Мөр | A (мөрний шугам) |
| armholeTopLeft / …Right | front, back | Armhole, upper (above the notch) | Суганы ухлаадас, дээд | A + C |
| armholeLowLeft / …Right | front, back | Armhole, lower (below the notch) | Суганы ухлаадас, доод | A + C |
| armholeLeft / armholeRight | front, back (ruffle) | Armhole | Суганы ухлаадас | A |
| sideLeft / sideRight | front, back | Side | Хажуу | A |
| sideLeft / sideRight | skirtFront, skirtBack | Side | Ташаа | A |
| waistLeft / waistRight | front, back (dress with a waist seam) | Waist | Бэлхүүс | A |
| topLeft / topRight | skirtFront, skirtBack | Top (waist) | Бэлхүүс | A |
| topLeft / topRight | front, back (off the shoulder) | Top edge | Дээд зах | C |
| hem | front, back, skirts, sleeves, trousers, ruffle | Hem | Хормой (sleeve: ханцуйны үзүүр; trousers: өмдний үзүүр) | A (ends: C) |
| capFrontTop / capBackTop | sleeve | Sleeve cap, front / back upper | Ханцуйны толгой, энгэр / ар тал, дээд | C |
| capFrontLow / capBackLow | sleeve | Sleeve cap, front / back lower | Ханцуйны толгой, энгэр / ар тал, доод | C |
| front / back / top | sleeve (ruffle) | Sleeve front / back / top | Ханцуйны энгэр / ар / дээд тал | C |
| underarmFront / underarmBack | sleeve | Underarm, front / back | Ханцуйны оёдол, энгэр / ар тал | B |
| top | pantsFront, pantsBack | Waist | Бэлхүүс | A |
| side | pantsFront, pantsBack | Outside leg | Гадна талын оёдол | C |
| inseam | pantsFront, pantsBack | Inside leg | Дотор талын оёдол | C |
| crotch | pantsFront, pantsBack | Crotch (rise) | Алны оёдол | C |
| part0 … part3 | bands (neck, armhole, top, waistband) | Band, section 1–4 | Туузны 1–4-р хэсэг | — |
| start / end | bands, sash, ruffle | Band end / start | Туузны үзүүр | C |
| top | bands, ruffle | Band outer edge (folded) | Туузны гадна ирмэг | C |
| top / bottom | sash | Sash edges | Бүсний ирмэг | C |

## Seams (`draftSeamId`): how to label them

Name a seam by what it joins, not by both ids:

| draftSeamId pattern | en | mn | grade |
|---|---|---|---|
| `front.shoulderX~back.shoulderX` | Shoulder seam | Мөрний оёдол | B |
| `front.sideX~back.sideX` | Side seam | Хажуу оёдол | A |
| `skirtFront.sideX~skirtBack.sideX` | Skirt side seam | Ташааны оёдол | A |
| `front.armhole…X~sleeveX.cap…` (4 per sleeve) | Sleeve to armhole (front/back, upper/lower) | Ханцуй суулгах оёдол | C |
| `sleeveX.underarmFront~sleeveX.underarmBack` | Sleeve seam | Ханцуйны оёдол | B |
| `neckband.partN~front|back.neckX` | Neckband to neckline | Захны тууз хүзүүнд | C |
| `armholeBandX.partN~…armhole…` | Armhole band to armhole | Суганы тууз | C |
| `topBand.partN~…topX` | Top band | Дээд тууз | C |
| `front|back.waistX~skirtFront|skirtBack.topX` | Waist seam | Бэлхүүсний оёдол | B |
| `waistband.partN~…` | Waistband to waist | Бүслүүр залгах оёдол | C |
| `pants…X.side~pants…X.side` | Outside-leg seam | Гадна талын оёдол | C |
| `pants…X.inseam~pants…X.inseam` | Inside-leg seam | Дотор талын оёдол | C |
| `pantsFrontLeft.crotch~pantsFrontRight.crotch` | Front crotch seam | Урд алны оёдол | C |
| `pantsBackLeft.crotch~pantsBackRight.crotch` | Back crotch seam | Арын алны (суудлын) оёдол | C |
| `<band>.start~<band>.end`, `sash.start~sash.end` | Band ends joined | Туузны үзүүр залгах | C |
| `ruffle.top~waistband.top` | Ruffle to band | Хуниас туузанд | C |

Darts (`construction.ts` internal stitches) are not edges, so they do not appear above. Label them Dart / Танаас (A).

## Notes for lane 1

- Some en/mn pairs share a word across edges. `top` means the waist on skirts and trousers, the top edge on an off-the-shoulder
  bodice, and the folded edge on bands. Label by piece and edge together, never by the edge name alone.
- The C words to confirm first, because the seam list shows them most: inseam, outside leg, crotch, sleeve cap,
  sleeve-to-armhole, neckband and waistband. They are questions 1, 4 and 5 in `mongolian-sewing-terms.md`.
