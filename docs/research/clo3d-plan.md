# Replicating CLO 3D: what the frames show, where we stand, what to build in which order

Written 2026-12-08 after the owner's decision to follow CLO closely instead of fixing the tee piecemeal. **Approved by
the owner on 2026-12-08, all stages in one go.** Sources: the frame sheets in `clo3d-frames.md`, our notes in `clo3d.md` and `garment-simulation.md`.
`clo3d-engine.md` was empty when this was written; the engine choices below must be checked against it.

**What "replicate" means here:** the same way of working and the same cloth behaviour, built by us. Not CLO's code, avatars,
icons, names or screen design.

## 1. What the frames show

| Frames | What happens | What an engine needs for it |
| --- | --- | --- |
| Outfit 0–4 s | The waistband goes on first. Flat front legs hang from it with threads along side seam and crotch, and close into trousers; the back legs follow. The arms are tinted blue meanwhile, apparently set aside. | Pieces placed flat, sewn by **threads that pull shut**; garments built up in stages; body parts that can be ignored |
| Outfit 1–8 s | Pleat and pocket lines on the trousers. | **Lines inside a piece** that fold or are sewn |
| Outfit 5–8 s | The top is two flat panels joined at the shoulder, then falls over the trousers. | **One garment over another** |
| Outfit 9–11 s | Lower sleeves: wide flat pieces sewn to a narrower edge become balloons; they are dragged into place by hand. | **Unequal seams (gathers)**; cloth that **moves while you drag it** |
| Outfit 12–15 s | A cuff sits as a ring round the wrist, is sewn on and holds the fullness; a hem band likewise. | Placement round any body part; bands shorter or stiffer than what they hold |
| Ruffle 1–3 s | Fitted top and sleeve; the avatar is posed by its joints. | Cloth that **follows a pose change** |
| Ruffle 0.75–1.5 s, 4 s | Darts are drawn on the top edge and the back, then sewn shut. The body shows through the cloth at the bust for a moment. | **Darts**. Also: CLO itself is not faultless mid-work; it recovers as the cloth settles |
| Ruffle 1.75–7 s | A long curved strip is sewn to a much shorter edge: it ruffles coarsely first, then finely. | Strong gathers; **fine mesh** for the final look |

## 2. Where we stand

| Ability | Ours today | Gap |
| --- | --- | --- |
| Flat pieces are the cloth's true shape | Yes | |
| Fabric: stretch, shear, bending per grain | Yes, 7 fabrics | Not measured on real cloth |
| Human body that cloth rests on | Yes (new mannequins) | Poses are presets; cloth is re-draped, not moved along |
| Sewing | Threads close external seams and internal darts; unequal seams gather; stays hold bands; Simulate shows it happen | Sewing chosen by hand |
| Placement round the body | Data-driven trunk, ring and arm shells | Interactive placement remains later |
| Garments | Tee, dress, skirt, trousers and a separate ruffle construction study | General construction editing UI is not built |
| Cloth against cloth | Points against triangles and edges against edges; long sleeves still tangle at a bent elbow | Bent elbows; layers |
| Fineness | 15 mm | 5–10 mm for ruffles |
| Live | Simulate button: sews, falls and can be dragged, in a browser worker at about real time | Pattern edits on live cloth; fine mesh |
| Fit maps | Tightness round the body, on finished and live cloth | Pressure; stretch along the grain (solver too soft there) |

Garments are now data. The server makes the finished garment; the browser simulates a coarser one on request.

## 3. Order of work

Each stage ends with one target from the frames. The next stage does not start until it is met and the tee's agreed
checks (`tests/drape/scorecard.test.ts`) still pass.

1. **Any garment, one system.** A garment becomes data: pieces, seam pairs, folds, where each piece sits on the body. Seams
   are threads that pull shut. *Target:* the tee, skirt and trousers all sew themselves with the same code; trousers match
   Outfit 1–4 s.
2. **Live engine.** The same solver runs in the browser off the page's main thread, on the graphics card if a short trial
   shows it is faster. Simulate button, visible threads, dragging cloth. *Target:* Outfit 9–11 s, page never freezes.
3. **Darts, gathers, pleats, bands.** *Target:* the ruffle top, start to finish.
4. **Layers and fine cloth.** Edge contact, tangle recovery, garment over garment, coarse while working and fine at the end.
   *Target:* the whole outfit, top over trousers; crossed arms without tangles.
5. **Fit maps and posing by joints.** *Target:* Ruffle 3 s, plus a strain map.
6. **Deel.** The same system with an overlapping front, stand collar, side closure and sash. Needs a trustworthy drafting source.

## 4. What this changes in earlier decisions

- SPEC §2.2 and §4.9 leave real cloth simulation out of the dress studio until muslins are sewn, and say the user never sews
  or arranges by hand. Stages 1–5 belong to `/studio`; using them in `/dress`, or hand sewing, needs a SPEC change.
- The drape moved to the server on 2026-12-07 because it froze the page. Stage 2 brings it back to the browser, but off the main thread.

## Stage 3 continuation, 2026-12-08

Implemented internal darts with retained intake, opposing signed folds, arc-matched gathered seams and reinforced bands.
The ruffle study has real flat pieces and seams. Raised its neckline and sized its band from the wearer; body contact and
stay constraints now converge together. Added full-garment checks for the neckline remaining above the bust and both band
edges retaining length within 2%, in addition to dart closure and the isolated construction fixtures.

At that point the live sewing engine (Stage 2), layers/fine mesh (Stage 4), fit maps/posing (Stage 5) and deel (Stage 6) were unchanged.
Validation and remaining baseline failures are recorded in `../handoff-3d.md`; do not treat the whole engine as regression-clean.

Final validation: 11 focused checks pass; full suite 243 pass / 3 unchanged baseline failures. Lint, typecheck and Webpack production build pass. Turbopack is environment-blocked. All 103 regression views inspected, no visible worsening.
