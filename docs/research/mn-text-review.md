# Mongolian text review of the studio (2026-12-16)

Every string in `src/lib/i18n/mn/` was compared with `src/lib/i18n/en/` on `clo-workflow` (fd35385). Both dictionaries were
loaded and flattened to 1,621 keys each, and the sewing terms were checked against `docs/research/mongolian-sewing-terms.md`.
No code was changed. **The reviewer is not a native speaker**:
- **Sure** items are mechanical (English left in, two words for one thing).
- **Check** items need a Mongolian seamstress before they change.

Each file's owner fixes their own strings. Keys are written as `file:path`.

## Mechanical: clean
- The same 1,621 keys exist in both languages, none is empty, and every `{placeholder}` matches its English.
- No word mixes Latin and Cyrillic letters.
- The typo "Юбкаы" (seamstress review) is gone.
- `homeText:faq.items[3].answer` is "TODO: хариулт". `HomeFaq` hides answers that start with "TODO", so nothing wrong shows,
  but the FAQ goes out one question short. The English has the same placeholder.

## Sure: fix before launch
| Key | Now | Proposed | Why |
|---|---|---|---|
| `studioText:exportMessages.printBlocked` | …Pop-up зөвшөөрөөд… | …шинэ цонх нээхийг зөвшөөрөөд… | English word in Mongolian text |
| `workbenchText:popupBlocked` | …pop-up зөвшөөрнө үү | …шинэ цонх нээхийг зөвшөөрнө үү | same |
| `dressText:sheet.profile` | …high-street хүснэгт… | …ердийн (high street) хэмжээний хүснэгт… | English term, unexplained |

## Sure: one sewing term, two words
| Term | Words found (count) | Proposed single word | Keys to change |
|---|---|---|---|
| dart | танаас (2), вытачка / вытачк- (9) | **танаас** (A in the terms list; вытачка is Russian) | `workbenchText:fields.dart` (Цээжний вытачкийн өргөн → Цээжний танаасны өргөн), `workbenchText:notes[1]`, `notes[2]`, `derivedHelp`; `dressText:workspace.properties.darts`, `checks.names.dart_legs`, `validation.checks.dart_legs`, `measurements.names.dart`; `menuText:commands.tool.dart` (the Dart tool's menu label) |
| sash vs waistband | бүс for both; бүслүүр (seam list); бүсэлхийн тууз (trims) | **sash = бүс**, **waistband = бүслүүр** | `sewingText:kindSteps.skirt[3]` (бүсийг → бүслүүрийг), `dressText:checks.edges.facing` (бүсний дотор → бүслүүрийн дотор), `trimsText:bandNote` (бүсэлхийн тууз → бүслүүр), `workbenchText:descriptions.skirt` (нугалсан бүс → нугалсан бүслүүр), `sewingText:yardageWaistband` (уян бүс → уян резин or бүслүүрийн резин) |
| rib vs elastic | резин for rib (`fabricNames:ribKnit` Резинэн сүлжмэл, `steps.sleeveHemLong` резин ханцуйвч) and for elastic (`propertiesText:elastic` Ирмэгийн резин) | **rib = судалтай сүлжмэл** (as `fabricDescriptions:ribKnit` and `markerText:hint` already say), **elastic = резин** | `fabricNames:ribKnit`, `sewingText:steps.sleeveHemLong.detail`, `sewingText:yardageWaistband` (резин даавуу → судалтай сүлжмэл) |
| notch | тэмдэг (sewing steps), тэмдэглэгээ (balance marks, `dressText:design.sleeveNote`, `workbenchText:sleeveNote`, `notes[1]`) | **тэмдэг** for a notch everywhere; keep тэмдэглэгээ for "marking" in general. See "Check" below for сэтэлгээ | the three keys named |
| neckline | захны ухлаадас (A, terms list), зах (many), хүзүүний нүх (`dressText:checks.edges.neck`, `studioText:material.wovenWarning`) | **захны ухлаадас** in labels and checks; зах is fine in sewing steps once the piece is clear | `dressText:checks.edges.neck` |
| hem | хормой (segment names, A), доод зах (9: sewing step titles, pattern labels, ease table, wizard) | **хормой** for a garment hem; ханцуйны / өмдний үзүүр for sleeve and trouser hems | `sewingText:steps.bodyHem.title`, `dressSteps.hem.title`, `kindSteps.skirt[5].title`, `patternText:allowance`, `dressText:pattern.label.hemNote`, `studio3dText:easeTable.levels.hem` |

Why the hem matters: **зах** already means collar and neckline in this text ("захад жигд татаж", onto the neckline). A step that
says "Ханцуйн захаас…" (`steps.sides.detail`) reads as "from the sleeve's collar edge".

## Check: ask a seamstress
1. **`sewingText:kindSteps.pants[5]`: "Эгэлийн зах" / "Эгэл бүрийн захыг"** for the trouser hems. "Эгэл" is not a sewing word
   the terms list knows. Proposed: "Өмдний үзүүр" / "Шуумаг бүрийн үзүүрийг" (leg hem). The most likely error in the
   dictionary.
2. **Skirt case endings:** юбкны (4) and юбканы (2: `workbenchText:notes[3]`, `descriptions.skirt`); юбкаг
   (`dressSteps.waist.title`) and юбкыг (`workbenchText:circleNote`). Pick one form of each.
3. **Sleeve genitive:** ханцуйн (17) vs ханцуйны (2). Either is fine; use one.
4. **Crotch:** the app says **сэрээ** (`kindSteps.pants[2]`, `[3]`: "сэрээний оёдол"). The terms list proposed алны оёдол
   (C). сэрээ matches Aldrich's "fork" and is already in use, so keeping it seems best. If confirmed, `seam-names.md` should
   follow the app.
5. **Notch:** тэмдэг (app) vs сэтэлгээ (terms list, B). Question 2 of the seamstress questions.
6. **Easing in:** суулгах (set in), суллаж (`dressText:design.sleeveNote`, "loosen") and шингээсэн are all used for easing a
   longer edge in. Wearing ease is чөлөө, used consistently. Pick one word for easing in (question 3).
7. **Seam allowance:** the app uses **оёдлын нэмэгдэл** everywhere (8, consistent). The terms list found оёдлын тавиас in
   textbooks (A). The app is consistent, so change only if the seamstress prefers тавиас.

## Owners (from the lanes' file split)
- `sewingText`, `seamListText`, `fabricNames`, `fabricDescriptions`: lane 2 / engine side.
- `studioText`, `studio3dText`, `toolbarText`, `propertiesText`, `trimsText`, `markerText`, `menuText`: lane 1 (1a / 1b / Claude 4 by file).
- `dressText`, `workbenchText`: the `/dress` engine (lane 2).
- `homeText`: the landing session.
