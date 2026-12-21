# Proposal: a more accurate photo → 3D that pleases the user (PA-R, 2026-12-18)

For: the manager and Claude PA (Track P, `docs/research/photo-garment-plan.md`). Proposal only; no code changed.
Owner asked: "how do we improve the accuracy of the photo to 3D? What effective yet simple solution pleases the user?"

## Where it is weak (numbers from the repo)

`evals/results/2026-12-11.json` (10 photos; may be stale) and the plan's 2026-12-17 table:

| What | Today |
|---|---|
| Garment kind right | 90 % |
| Fabric right | **30 %** |
| Length error, measured from the photo | **11 cm**, worse than the named estimate (5 cm); gate D-36 is ≤ 6 cm |
| Sleeve length error | 3.4 cm (passes the 4 cm gate) |
| Time to read (local Ollama) | **34–100 s**, then a 25–86 s drape on a bare form |
| Garments it can make | 4 kinds: a ruffle top became a dress, a deel a sleeveless dress |

The AI's choices are not the main problem. Fabric, lengths, waiting and unknown garments are.

## Proposal: put the user where the AI is weakest

Rule kept: the AI returns choices, never geometry (CLAUDE.md, `docs/photo-to-3d.md` §3).

1. **Confirm card before drafting** (spec stage H). One line of chips under the photo, e.g. "T-shirt · oversized · crew neck
   · long sleeve · cotton jersey". A low-confidence field is highlighted; a tap opens its choices. About 5 s for the user,
   and it fixes most of the 10–30 % the reader gets wrong. Users like being asked.
2. **Fabric by feel, not by guess.** 30 % can't be fixed by a better model: cloth is rarely visible in a photo. Four or five
   big swatches in plain words (stretchy T-shirt · crisp shirt · denim · soft and flowy · thick wool), the reader's guess
   preselected. One tap.
3. **Drag the hem on the photo.** Draw the measured hem and sleeve end as lines on the user's photo; the user drags them into
   place. Stage D already turns a body position into cm, so a dragged line is exact (target ≤ 2 cm, against 11 today).
4. **Feel fast.** The cloud reader (Claude Haiku 5.5, P0) targets < 10 s against 34–100 s on Ollama; it needs
   `ANTHROPIC_API_KEY` on the owner's Render service (P0 step 1, owner). While the drape runs, show the nearest ready-made
   garment at once instead of the bare form (P0 step 4).
5. **Say so when it can't make it.** "This looks like a deel: we can't make deels from a photo yet; here is the closest we
   can." Better than a silent sleeveless dress. Then the deel (P1) as the first new kind.
6. **Better photos in.** A tip with an outline on the upload screen: whole garment, from the front, flat or worn, plain
   background. Helps pose and the colour mask for free.

## Order and how to measure it

Owner's key on Render → 1 + 2 (one card) → 3 → 5, then P1 deel → 6. Grow the eval set from 10 to about 50 labelled photos
(tops, deels, trousers, dresses; worn and flat) so each step is measured: kind, fabric, length and sleeve error, seconds,
and how often the user changed a field on the card (fewer changes = a better reader).

## Owner

- Agree with the order? Who builds 1–3 (they touch the photo route, the manager's until P0 is done, and a new studio panel
  the redesign would mount)?
