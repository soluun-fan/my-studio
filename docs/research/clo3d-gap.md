# CLO3D and the Uran studio: what differs, and what to build to finish the studio

Written 2026-12-14 for the owner, who will rebuild the studio's look and tools. Sources: `reports/CLO3D cloth garment and avatar
engine.md` (with its notes in `research_notes/`), `docs/research/clo3d.md`, `clo3d-plan.md`, `docs/handoff-3d.md` and the code on
this branch. CLO facts came mostly through search snippets (its help site was blocked); treat exact CLO numbers as approximate.
"Replicate" means the same way of working and cloth behaviour, built by us: not CLO's code, avatars, icons, names or screen design.

## 1. The physics: how the cloth differs

| Topic | CLO3D | Uran today | Gap and what it costs us |
|---|---|---|---|
| Solver | Implicit: the whole garment solved together each step (a large linear system, conjugate gradient). Weight carried through the whole piece | XPBD: one constraint at a time, a few passes per substep (`stepDrape`) | **Largest gap.** Hanging cloth stretches 3–5.5% where the fabric allows 0.25% (`docs/handoff-3d.md`). Ties (`drapeTethers`) hide part of it |
| Stretch fix | Built into the global solve | Multi-pass fix exists (0.9% stretch, hem 1.6 cm higher) but makes 8–47 armpit crossings, so it is off | Fix armpit self-contact first, then switch it on |
| Mesh | Triangles at the particle distance (PD), 20 mm while building, about 5 mm for the final look; **PD set per piece** | Grain-aligned lattice; 15 mm coarse, 7.5 mm fine pass, **per piece since 2026-12-14** (bands at half: `drapePieceFineness`) | Sleeves finer broke the hands-on-hips check; needs the contact fix first |
| Bending | Weft/warp/bias bending plus **buckling**: softer once a fold has started, so creases stay sharp | Bending per grain, measured against the elastica (within 3°, any cut angle) | No buckling regime: folds are rounder than CLO's |
| Body contact | Avatar skin offset about 3 mm; collision along surface normals (fails on flipped normals) | Distance field, 5 mm body, 6 mm limbs; more robust than normals | Cloth sits 2 mm further off. Hands-on-hips jitter remains |
| Cloth on cloth | Per-piece extra collision thickness (about 2.5 mm, raised on layered pieces); layer order | Points on triangles, edges on edges, 4 mm; layers only as a whole garment underneath | No layer order or per-piece thickness: belts, plies and pockets are not possible yet |
| Friction | Static and kinetic, per fabric and for the avatar | One pair (0.35 / 0.6) | Static friction would hold cloth that should stay put |
| Seams | Seam lines pulled shut; M:N sewing, fold angle and strength per seam | Threads pull shut, then weld; unequal seams gather | No fold angle/strength per seam (collar stands, bands fold) |
| Speed | GPU simulation, near real time at 20 mm | Server drape about 60–90 s; live cloth in a browser worker, coarser | Live view is coarse; final look takes a minute |
| Fabric data | 0–99 unitless sliders, measured with their Fabric Kit | Physical units, checked against KES data | **Ours is better**; keep it |

## 2. The garment and studio tools: what CLO lets a user do

| Area | CLO3D | Uran today | Missing |
|---|---|---|---|
| 2D pattern | Draw and edit any point and curve; internal lines; darts; notches; seam allowance; symmetric editing; grading to sizes | Drafted from measurements; drag a hem to change length or sleeve; drag any outline corner (kept as an offset over the draft); select a piece | Curve editing (bend a segment); internal lines; user darts and notches; seam-allowance editing; sizes |
| Sewing | The user sews edge to edge (also M:N); sewing shown as lines | Seams come from the draft automatically; Simulate shows threads pull shut | User-made seams |
| Placement | Arrangement points round the avatar; drag pieces to them | Automatic shells round trunk and arms | Manual placement |
| Construction | Fold angle/strength, Strengthen, Solidify, Freeze, Elastic, Shirring, pins with strength, tack | Darts, signed folds, band stays only in the ruffle study | All per-line and per-piece states |
| Trims | Buttons, buttonholes, zippers, topstitch, puckering, seam taping | Stitch lines drawn on the tee | Functional trims |
| Avatar | Editor by measurements; many avatars; poses and joints; motion | Mannequin from measurements (form or body, female or male); preset poses; four drawn heads; arms posed by sliders and by dragging their joints in 3D | Leg joints; motion; tape measures on the body |
| Fit | Strain, stress, pressure and fit maps (8 colour bands); measuring tape | Tightness round the body only | Strain along the grain; pressure; tapes |
| Fabric look | PBR maps (normal, displacement, roughness), U3M/ZFAB, colourways | Drawn yarn texture at 64 mm tiles, prints, dyes, close-up | Normal map from a print; rendered thickness; colourways per garment |
| Render | Real-time viewer plus ray-traced render (V-Ray style), turntable | Real-time viewer, depth shade in folds, picture, turntable film | Offline render (not needed on the web) |
| Output | Tech pack, BOM, DXF patterns, OBJ/FBX/GLB, grading | SVG and printed patterns, A4 tiles, yardage, GLB | DXF; tech pack |
| Garments | Anything a designer draws | Tee, dress, skirt, trousers, deel (stand-in), ruffle study | Jacket, collar, cuffs, closures |

## 3. Order of work to finish the studio

Physics first, because every tool after it shows the cloth. Each step ends with the scorecard green and the `npm run shots`
comparison checked.

1. **Armpit self-contact**, then switch on the multi-pass stretch fix. Ends the stretch error (gap 1, the largest).
2. **Finer sleeves and cuffs** (`drapePieceFineness`), once step 1 stops the hand and hip jitter.
3. **Fold angle and strength per seam, Strengthen per piece**: built 2026-12-14 (deel collar interfaced); next, use them on cuffs and bands.
4. **Layer order, pins, per-piece collision thickness**: sash over a deel, collar plies.
   *Fabric per piece, Property Editor (physical properties), 3D/2D toolbars: built in my-studio (2026-12-14).*
   *Pins: built (2026-12-14).* While Simulate runs, the Pin tool in the 3D strip leaves the cloth pinned where the hand lets go
   (`ClothPins`); "Remove pins" takes them all out. Pins hold full strength (CLO's have a strength) and end with the run.
5. **Buckling**: sharper creases.
6. **Point and curve editing on the 2D pattern**, kept tied to the draft (a moved point is stored as an offset from the drafted one).
   *Points: built (2026-12-15).* Edit (Z) shows a square on every outline corner; dragging, arrow keys or Delete move or put it
   back (`PointMoves` in the spec, named by the edges they join). Re-drafting keeps them; front/back seams left unequal show in
   the fit note and status bar; the 3D garment is cut from the edited pattern. Curves (bending a segment) still to do.
7. **Joint posing**, cloth carried across the pose change.
   *Arms: built (2026-12-15).* Pose tool (E) in the 3D strip shows shoulder, elbow and wrist through the cloth; the elbow turns
   the arm at the shoulder, the wrist bends the elbow; letting go re-sews the garment on the new pose. Legs still to do.
8. **Strain and pressure maps**, once step 1 makes along-grain stretch honest.
9. **Trims** (buttons, zip) and **DXF / tech pack** export.

The 2D and studio UI can be redesigned in parallel with steps 1–5: none of them changes the screen.
