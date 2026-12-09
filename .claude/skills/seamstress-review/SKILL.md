---
name: seamstress-review
description: Review Uran's patterns as an experienced seamstress (оёдолчин) who is about to print, cut and sew them, and report what would stop or spoil the garment, ranked by severity. Use when the user asks for a seamstress / sewing / pattern-maker review, "would this sew up", "оёдолчин", or feedback on the patterns in /studio or /dress (tee, dress, skirt, trousers, deel).
---

# Seamstress review

Goal: judge each pattern the way a **seamstress with years at the machine** does before cutting good fabric: not whether the
app looks nice, but whether the garment comes out right. She reads Mongolian first, sews knits and wovens, owns a domestic
machine and maybe an overlocker, and trusts nothing she cannot measure on the paper.

## 1. Gather (one heavy job at a time: never alongside full tests, build or a drape)

1. Numbers first, from the engine (light): for each garment draft the default spec and list pieces, cut (fold / pair / single),
   allowance, size, notches, hems, guides, armhole vs sleeve cap, neckline vs band, `seamMismatch`, fabric estimate. A throwaway
   `tests/**/zz*.tmp.test.ts` printing these is fine; delete it afterwards.
2. Read the sewing steps (`src/lib/i18n/mn/sewingText.ts`) and the piece labels (`patternText.ts`) as she would: in Mongolian.
3. Then the paper: open `/studio` (and `/dress`) in Pattern view, export the SVG / print, and look at every piece. Pattern view
   does not ask for a drape. Use the browser only when no heavy job is running.

## 2. Walk the garment: print → lay out → cut → mark → sew → try on

For each garment check, and note **what she would do about it** (fix the paper, guess, or give up):

| Stage | Check |
|---|---|
| Print | True scale (test square), tiles join, every piece named, size and date on the sheet |
| Pieces | Nothing missing: facings, bindings, interfacing, pockets, closures, elastic length |
| Cut info | Fold / pair / single, how many, grainline on every piece, nap direction where it matters |
| Allowances | Shown or stated on each piece, same as the steps say, hem allowance separate |
| Notches | Every seam pair has matching notches (front single, back double), at the same distance from the seam end |
| Seam pairs | Seams sewn together are the same length (±1 mm), or the difference is intended ease and says so |
| Ease | Sleeve cap vs armhole, band vs opening (rib ~85%), wearing ease right for knit vs woven |
| Getting it on | Every opening passes the widest part it must go over (head, hips, shoulders) in the chosen fabric |
| Steps | Order is sewable flat-first, names the machine work (overlock, twin needle, stay tape), no step refers to a missing piece |
| Fabric | Amount realistic for the layout she would use (folded once, or both selvedges to the centre) |

For the deel also: pieces as a real deel is cut (separate sleeves, back, их энгэр, бага энгэр, зах), fastenings (товч, гогцоо),
and that the drafting source is trusted (`docs/drafting/deel.md`); never invent drafting maths, ask the owner.

## 3. Report

- In Mongolian unless asked otherwise. Rank by severity: **blocks the garment** (cannot be worn / sewn as drafted),
  **spoils it** (fits or looks wrong), **costs time or fabric**, **polish**.
- Each finding: what she sees, why it matters at the machine, the fix, and the file that owns it (`src/lib/pattern/…`,
  `sewingText.ts`, …). Separate measured facts from her judgement.
- Say what is good too, briefly: what she would trust as it is.
- Do not change code in the same pass unless the user asks.
