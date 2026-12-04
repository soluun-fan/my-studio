# Real garment drape: how pro tools do it, and our plan

Research note, 2026-12-04. Scope: the **tee studio** 3D view (`/studio`). The dress studio's Phase B (roadmap M2b) can
reuse the result later, but only after a SPEC change. Companion to `clo3d.md`, which covers CLO's UI and workflow.

## 1. Why the current preview has hit its limit

Today the garment starts **already sewn**, as a tube shaped like a stack of ellipses around the body. A coarse
cage (48 × 72) only sags under gravity, and a B-spline carries that onto the detailed mesh. What that leads to:

- **Folds are generic.** A tube has no spare fabric, so the folds come only from gravity and a seeded nudge. Real folds
  come from the pattern having more cloth than the body needs in one place (hem, sleeve, back) and less in another.
- **The silhouette is fixed.** The back hem cones outward because the tube's rest shape is round. Nothing pulls it in.
- **The cloth can pass through itself.** There is no self-collision, so deep folds can't stack and the underarm layers cross.
- **The body is geometric.** Ellipses, plus a front/back skew added on 2026-12-04, are not a body.

These can't be tuned away. They follow from the rest shape being the sewn tube instead of the flat pattern.

## 2. How CLO, Marvelous Designer and research simulators work

The same five steps show up in CLO's documentation, the SNU work behind it (TAGCON), GarmentCode/GarmentCodeData
(ECCV 2024, XPBD on NVIDIA Warp) and the differentiable-simulator papers:

1. **Mesh the flat pieces.** Each 2D piece is triangulated at a *particle distance* (PD): the average edge length.
   CLO defaults to 20 mm and users drop it to about 5 mm for the final look. PD should not change how the fabric behaves.
   **The rest lengths come from the flat pattern.** That is the key difference from what we do.
2. **Arrange.** Pieces are placed flat or curved on simple shapes around the body: cylinders round the torso and arms
   ("cylindrical abstraction" in TAGCON), at *arrangement points*. Nothing may start inside the body.
3. **Sew.** Paired seam edges are joined by seam constraints that pull them together during the first steps of the simulation.
   A seam that is defined wrongly makes the simulation fail, so seam pairing must be exact (same length, matching direction).
4. **Simulate.** Cloth physics with in-plane stretch and shear, bending, gravity, friction, collision with the body
   (distance-field or mesh based, with a cloth thickness of a few mm) and **self-collision**. GarmentCodeData stresses
   that extra cloth-to-cloth and body-to-cloth handling was what made drapes come out right across many bodies and designs.
5. **Finish.** Fine PD, thickness rendering, then fit maps (strain, stress, pressure).

## 3. Techniques we would use

| Topic | Choice | Why |
| --- | --- | --- |
| Solver | XPBD with **substeps**: many small steps, one iteration each (Macklin et al., *Small Steps*, 2019) | Stable and simple. Substeps beat more iterations for the same cost. Our solver is already XPBD. |
| Stretch and shear | Per-triangle constraints in grain coordinates: warp, weft and bias each with their own compliance | Woven cloth is anisotropic (Garg et al. 2007). Knits stretch more across the grain. |
| Bending | Isometric quadratic bending (Bergou et al. 2006) or dihedral angles; stiffness from our gsm × bending length³ | Constant Hessian, cheap. Our fabric presets already give the stiffness. |
| Body collision | Signed distance field of the avatar, sampled on a grid at about 4–5 mm, thickness about 2.5 mm, friction | Works for any body mesh, and the lookup cost doesn't depend on mesh size. |
| Self-collision | Particle hash grid, pairs closer than the thickness, skipping neighbours that are already close in the rest shape (Ten Minute Physics lesson 15) | Proven in JavaScript, and it is what lets folds stack. |
| Where it runs | **Web Worker on the CPU first**, using typed arrays. WebGPU later if the PD we need is too slow there. | Ten Minute Physics runs 6,400 triangles at over 30 fps in JS on a phone. A tee at PD 20 mm is about 2.5k vertices, at 10 mm about 10k. WebGPU XPBD needs graph colouring and is harder to debug (there are reference projects). |
| Draping model | "Drape" runs to rest (a few seconds, with progress shown), then the result is displayed. No live sim while viewing. | Same as CLO's Simulate toggle. Cheap while idle, and the result can be cached by spec, fabric and size. |

## 4. Avatar

| Option | Licence | Fit for us |
| --- | --- | --- |
| **Anny** (NAVER LABS, 2025) | Code under Apache-2.0. MakeHuman-derived assets under CC0. | Parametric from phenotype, all ages, calibrated with WHO data. **Recommended.** Bake a base mesh and shape blendshapes to glTF offline, then fit them in JS to our measurements (height, chest, waist, hip, shoulder). |
| MakeHuman exports | CC0 for exports. AGPL for the tool itself. | Good fixed bodies. Fitting to measurements is less direct. |
| SMPL family | Restrictive licence (check per model) | Avoid for a product. |

The rule stays: **the body depends only on measurements, never on fit**. Arms are posed in an A-pose, as in CLO.

## 5. Plan (each step ships on its own and keeps tests green)

- **R0. Spike, 1–2 days, decides CPU or GPU.** Triangulate one front panel at PD 20 and 10 mm with flat rest lengths.
  Drop it onto today's body through a distance field built from the ellipse profile, in a Worker, and time each substep.
  Exit: it settles in under about 3 s at PD 15 mm on a laptop, or we plan the WebGPU port up front.
- **R1. Sewn tee, replacing the cage.** Mesh every piece from its *sewing line* (allowances drawn, not simulated). Resample
  paired seams to equal vertex counts. Arrange the pieces on cylinders, add seam constraints whose stiffness ramps up
  over the first 0.3 s, and drape. The neckband keeps its drafted 85% length, so it pulls the neckline round on its own.
  The hem gets a doubled, stiffer strip along the turned-up allowance.
  Tests: seams close to under 1 mm, no particle inside the body, edge strain under 3%, front ≠ back.
- **R2. Self-collision, anisotropy and the bending model.** Add the hash-grid self-collision, warp/weft/bias compliance
  from the grain line, and quadratic bending. Tests: no triangle pairs crossing after the drape, and drape ordering by
  fabric (silk lands lowest, denim stays broadest).
- **R3. Avatar.** Anny-based body fitted to measurements, with its distance field precomputed once per body. Posed arms.
  This replaces `bodyProfile`, the ellipses and the capsule arms.
- **R4. Speed and finish.** A PD quality slider, cached drapes, thickness rendering for hems and collars, a strain/fit
  map. Port the solver to WebGPU if R0 or R2 show the CPU is too slow.
- **R5. Dress studio.** Reuse it for M2b Phase B (needs a SPEC §4.9/§12 change), sewing from the dress `SeamPair`s.

**What stays:** fabric presets (gsm, bending length, shading), textures, the 2D→3D flat/sewn explode view (the morph
target becomes the flat mesh itself), the stitch display and the arm poses.

## 6. Risks

- **Speed in the browser** at fine PD with self-collision. R0 measures this before we commit.
- **Arrangement and seam failures.** Pro tools ask users to fix these by hand, but we have to do it automatically. We draft the pattern
  ourselves, though, so every seam pair is known exactly. That is our advantage.
- **Avatar pipeline.** Baking Anny needs Python once, offline. Check the asset licence files before shipping.
- **Size of the work.** R0–R2 is a rewrite of `src/lib/cloth/`. Until R1 lands, the current preview stays as the fallback.

## 7. Why the first drape looked like plastic or elastic (2026-12-05)

The R1 drape had the right pipeline but the wrong material model. What real cloth does, and what changed:

| Real fabric | First drape | Now |
| --- | --- | --- |
| Stretches very little under its own weight: wovens a few % at 500 gf/cm (KES EMT 3–10%), knits more but only under real force. | One constraint pass per substep could not carry the weight from the shoulders: 5–7% sag at the top, like rubber. | Substeps at 720 Hz, two stretch-limit sweeps, and long-range attachments (each point no farther from the top than the flat cloth reaches). A hanging 70 cm poplin sheet ends 0.2% longer. |
| Shears one to two orders of magnitude more easily than it stretches (KES G 0.3–1.2 gf/cm·deg ≈ 170–670 N/m per rad). That is how a flat piece wraps a curved body. | Triangle edges mixed shear with stretch, and the edge strain limit locked the diagonals, so the cloth acted like paper and tented. | Strain-based triangles (Müller et al. 2014): weft, warp and shear separately, with stiffness per fabric. The limit applies along the grains only. |
| Buckles at almost no compressive load (Choi & Ko 2002). Wrinkles come from that. | Edges resisted squashing as hard as stretching. | Compression is 50× softer than tension. |
| Knits are soft at first, then lock (a J-shaped curve); courses are much softer than wales; 1×1 rib is softest. | Same stiffness everywhere. | Low knit stiffness up to a lock-up limit per grain (jersey courses 25%, wales 8%; rib 50%). |
| Bending sets the fold size: stiffer cloth makes bigger folds (Cerda & Mahadevan). | Jersey and denim were stiffer than measured. | Bending lengths put G = weight × length³ inside KES-FB2 ranges (knits 0.002–0.05, shirtings 0.04–0.1, heavy denim about 1 gf·cm²/cm). |
| Folds follow the grain; a triangle mesh folds cleanly only along its own edges. | Triangular lattice with no vertical edges, so hanging folds zigzagged and locked. | Grain-aligned square lattice with random diagonals, like Marvelous Designer's quad mesh. |
| Seams carry pressed allowances: an extra ply that stiffens the seam line (sewing-analysis patents; Rodríguez & Cirio, "True seams"). | Seam hinges were made 20× softer. | Seam particles count two plies: heavier and stiffer, so the seam reads as a slight ridge. |
| Looks matte. Fibres scatter a soft, paler rim at grazing angles; there is little mirror highlight except on satin and filament silk. Fold valleys are darker. | Specular highlights, dye-coloured sheen, no darkening in folds. | Low specular for cotton, linen and wool. Sheen tinted 30% toward white. Per-vertex fold shading from the drape (valleys darken to 60%). |

Still limited by particle distance: at 15 mm the shortest ripple is about 5–6 cm, so fine wrinkles need 5–10 mm, which
needs the Web Worker or WebGPU (R4). The ellipse form still makes the shoulder yoke tight (R3).

Further sources: [Strain Based Dynamics (Müller et al. 2014)](https://matthias-research.github.io/pages/publications/strainBasedDynamics.pdf),
[Stable but responsive cloth (Choi & Ko 2002)](https://history.siggraph.org/?p=118450),
[Data-driven elastic models for cloth (Wang, O'Brien, Ramamoorthi 2011)](https://wanghmin.github.io/publication/wang-2011-dde),
[Kawabata evaluation system (Cotton Inc.)](https://www.cotton.org/beltwide/proceedings/getPDF.cfm?year=2002&paper=N012.pdf),
[KES overview](https://www.sciencedirect.com/topics/engineering/kawabata-evaluation-system),
[Knit mechanics: J-shaped response (arXiv 2307.12360)](https://arxiv.org/html/2307.12360v3),
[Geometry and elasticity of a knitted fabric (Poincloux et al.)](https://arxiv.org/pdf/1801.08355),
[Production friendly microfacet sheen BRDF (Conty & Kulla 2017)](https://blog.selfshadow.com/publications/s2017-shading-course/imageworks/s2017_pbs_imageworks_sheen.pdf),
[KHR_materials_sheen](https://wallabyway.github.io/Khronos-glTF-repo-GHPages-test/extensions/2.0/Khronos/KHR_materials_sheen),
[Perception of cloth appearance (Cornell)](https://www.cs.cornell.edu/~kb/publications/HVEI12InvitedAbstract.pdf),
[True seams (Rodríguez & Cirio)](https://history.siggraph.org/?p=117836),
[Pixar: simulation vs render meshes for seams](https://research.pixar.com/docs/2022.SiggraphTalks.WG.pdf),
[Simulation of clothing with folds and wrinkles (Bridson et al. 2003)](https://graphics.stanford.edu/papers/cloth2003/),
[Long range attachments (Kim, Chentanez, Müller 2012)](https://matthias-research.github.io/pages/publications/sca2012cloth.pdf).

## Sources

- [CLO: Particle Distance Setting](https://support.clo3d.com/hc/en-us/articles/115000414447-Particle-Distance-Setting) and
  [6 Things to Know About Particle Distance](https://support.clo3d.com/hc/ja/community/posts/360002664467-6-Things-to-Know-About-Particle-Distance)
- [TAGCON: construction of virtual garments from tagged panels (SNU)](https://core.ac.uk/download/300150963.pdf)
- [GarmentCodeData (Korosteleva et al., ECCV 2024)](https://arxiv.org/abs/2405.17609)
- [Inverse Garment and Pattern Modeling with a Differentiable Simulator](https://arxiv.org/pdf/2403.06841)
- [Patent: defining seams of a virtual garment](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10617165)
- [Macklin et al., Small Steps in Physics Simulation (SCA 2019)](https://diglib.eg.org/items/322424d5-a24f-490a-a6bb-542233852032/full)
- [Ten Minute Physics 15: cloth self-collision](https://matthias-research.github.io/pages/tenMinutePhysics/15-selfCollision.pdf)
- [Bergou et al., A Quadratic Bending Model for Inextensible Surfaces](https://cs.columbia.edu/cg/pdfs/9_QuadBend.pdf)
- [Garg, Sastry, Zorin: cubic shells / orthotropic bending](https://cs.nyu.edu/~dzorin/papers/garg2007cs.pdf)
- [PBD cloth stretching and bending (physics-based simulation book)](https://phys-sim-book.github.io/lec32.1-pbd_cloth_constraints.html)
- [jspdown/cloth: XPBD on WebGPU with graph colouring](https://github-redirect.dependabot.com/jspdown/cloth)
- [Real-Time Cloth Simulation Using WebGPU (2025)](https://arxiv.org/pdf/2507.11794)
- [Anny: a free-to-use 3D human parametric model (NAVER LABS)](https://europe.naverlabs.com/blog/anny-a-free-to-use-3d-human-parametric-model-for-all-ages/),
  [paper](https://arxiv.org/abs/2511.03589)
- [MakeHuman: licence and commercial use of exports](https://static.makehumancommunity.org/oldsite/faq/can_i_sell_models_created_with_makehuman.html)
