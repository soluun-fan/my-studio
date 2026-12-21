# Photo → 3D → pattern: who does what (2026-12-21)

The owner's goal: any clothes photo becomes an accurate 3D garment and sewing pattern, parts we don't have are generated on the
spot, and shaping them is as easy as a game. One job per terminal. Rules as always: `CLAUDE.md`, `START-HERE.md` ("Shared by
both lanes"), own clone or worktree, heavy jobs only through `scripts/heavy.sh`, "takes" / "landed" in `lanes-talk.md`.

**To start a terminal:** open the project, run `claude`, paste: `You are Terminal B (or C, D). Read docs/research/photo-terminals.md
and do your job.`

## Taken: Terminal A (helpers inside it, already running; don't start these again)

| Job | Local branch |
|---|---|
| Trouser leg shape (`pa-t5-legs`), dress sleeves, hood, deel; then the casual jacket (ALD p.142, D-60) | `photo-variety` |
| Generated parts: ruffle, tier, peplum, cape, bell cuff, patch from `spec.addedParts` (`src/types/addedPart.ts`), in 2D, 3D and the reader (D-59) | `added-parts` |
| Shaping: Parts tray, tap a part on the 3D garment, pull it, swap it, remove it | `photo-shape` |

Next for the same helpers (2026-12-21): the photo card shows the parts it found, with pictures, to change or remove (plan E6);
two garments from one photo, a top with a skirt or trousers (P3, branch `photo-two-garments`).

Terminal A also joins these branches, runs the full tests and lands them. Until then others leave alone: `photoParts.ts`,
`teePhotoReadingSchema.ts`, `readingToSpec.ts`, `draftPattern.ts`, `designGarment.ts`, `StudioWorkspace`, `GarmentViewer`.

## Free

**Terminal B: measure the photo reader.** Needs the Mac with `.env.local` and the 55 eval renders (`handoff-new-mac.md` §2).
1. The E0 after-run on the clo-workflow tip: `npm run eval:photos` on all 55 (fresh, no `RESUME`), then `npm run eval:gate --
   evals/results/<date>.json`. Post before / after per field and garment kind.
2. Fit on skirts and trousers from their width in the clothes mask, as tees and dresses have (`maskFitWidth`, `fitFromWidth`);
   see the unlanded widths on `origin/photo-e3-wip`. Calibrate on the renders, measure again.
3. The owner's real photos when they come (kept out of git, D-35): the same table for them.

**Terminal C: the public site, as a first-time visitor.** Light. Read a tee, a crop top, a dress, a skirt and trousers from photos
on the live site (clo-workflow is in main since PR #34), in mn and en, on a phone-sized window too. Fix wording and small interface
faults outside Terminal A's files; list the rest in `lanes-talk.md`. Then check the exports (SVG / PDF at 1:1) and the Mongolian
sewing steps, left over from the seamstress review.

**Terminal D: long cuffed sleeves cross themselves** (58 cm, whole body; `tests/garment/longSleevesBody.test.ts` lists it as
known). Engine work in the cloth-on-cloth contact, so heavy: not on the 8 GB Mac while Terminal A runs. Needs the fingerprint and
`npm run shots` before and after.
Then the soft sash (`BELT_TYPES.sash`): it slides 18 cm to the hips, or crosses the garment when cut snug, so the menu leaves it
out (`useBeltCommands`). Find a way to hold or tie it at the waist on any garment, then offer it.

## Later

The blazer (lapels, two-piece sleeve, lining): after the casual jacket, and once the owner has chosen the books.
