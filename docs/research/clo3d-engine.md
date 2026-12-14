# How CLO 3D is built and works (engine and system), and how we rebuild it

Researched 2026-12-08. This is the companion to `clo3d.md` (UI/UX). That file covers *what the user sees*; this one
covers *how the software works inside* and how we build the same thing in our browser stack.

**Honesty note:** CLO is closed source. Nobody outside CLO Virtual Fashion knows its exact code. Everything below
comes from CLO's support pages, its public API docs, job postings, patents (read only as search snippets: the patent
sites are blocked from this environment), the founders' academic papers and third-party research. Each claim is
labelled:

- **[doc]** stated by CLO (support centre, API docs, CLO-SET docs, job postings)
- **[paper]** published research by people tied to CLO, or research that uses CLO
- **[inferred]** our reading of the evidence; likely, not confirmed

**What "exactly that" can mean for us:** we can rebuild the same *architecture and behaviour* (flat pattern →
mesh → sew → simulate on a body → fit maps, with 2D and 3D live-linked). We cannot and should not copy CLO's code,
file formats, fabric library, avatars, names or look; several of its methods are also patented (§9).

---

## 1. Company and lineage (why the engine looks the way it does)

| Fact | Source |
|---|---|
| CLO Virtual Fashion, Seoul, founded 2009. Makes **Marvelous Designer** (film/games) and **CLO 3D** (fashion). Same engine core under both. | [doc] |
| Co-founder **Jaden Oh** wrote the first prototype as a student (PhD, KAIST) and won a 2024 Academy Sci-Tech award for "a pattern-based approach to digital costume construction that unifies design and visualization". | [doc] |
| First production client: Weta Digital (*The Adventures of Tintin*, 2011). | [doc] |
| CLO's fabric controls (**buckling ratio**, **buckling stiffness**) match the model of *Choi & Ko, "Stable but Responsive Cloth", SIGGRAPH 2002* (Seoul National University): a semi-implicit solver that treats compression as *buckling* (cloth folds instead of shrinking) and so needs no artificial damping. The same paper is the core of the Qualoth film-cloth plug-in. | [paper] + [inferred link] |
| Independent researchers describe CLO's simulator as a **Baraff–Witkin style implicit integrator** with a non-linear stretch curve; another describes it as particle/PBD-like. CLO's own settings page names a **CG (conjugate gradient) solver**, which only an implicit method needs. | [paper], [doc] |

**Takeaway:** CLO's heart is a 1998–2002 era *implicit, triangle-based, anisotropic cloth model with
buckling-aware bending*, solved each step with conjugate gradients, wrapped in very good pattern tooling.

## 2. Tech stack

| Layer | What CLO uses | Source |
|---|---|---|
| Language | **C++17** | [doc] job posts |
| Desktop UI | **Qt** (Qt Widgets), Windows + macOS; Marvelous Designer also ships on Linux since 2025 | [doc] |
| Simulation | CPU solver (default, "stable") + **GPU** solver (faster, less stable with layers). R&D roles ask for **CUDA / OpenCL**, plus Vulkan / Metal for graphics | [doc] |
| Build / CI | Git, GitHub, TeamCity, Python scripts; plug-in SDK built with **CMake** | [doc] |
| Plug-in API | C++ SDK (`.dll` / `.dylib`) + embedded **Python** API: import/export ZPRJ, ZPAC, avatars, fabrics, render, simulate | [doc] |
| Files | `.zprj` project · `.zpac` garment (patterns + sewing + fabric) · `.zfab` fabric · `.avt` avatar · exports OBJ/FBX/glTF/USD, DXF-AAMA for patterns | [doc] |
| Cloud (CLO-SET) | Upload ZPRJ/ZPAC/AVT → server bakes a **ZRest** file (geometry + materials only) → shown in the browser by `closet.viewer.js` (open-sourced viewer, three.js-style WebGL) | [doc] |
| Rendering | Real-time OpenGL-class viewport + separate offline "Render" (path traced) | [doc] / [inferred] |

So CLO is a **native desktop app**; the web only *views* baked results. We are the reverse (web first). That matters
for §7: the browser has less compute, so we must be smarter about mesh size and solver choice.

## 3. The pipeline, step by step (the part to copy)

```
 2D pattern pieces ──► mesh at particle distance ──► arrange around avatar ──► sew ──► simulate ──► fit maps / render
     (CAD curves)       (triangles, UV = 2D coords)   (bounding volumes)     (constraints)  (implicit + CG)
          ▲                                                                                   │
          └──────────────── edit in 2D: remesh, carry 3D state over, keep simulating ◄────────┘
```

### 3.1 Pattern model [doc]
- A piece is a closed outline of **segments** (lines, curves) with points; plus **internal lines** (darts, fold
  lines, topstitch), **notches**, **grainline**, seam allowance per segment.
- Pieces can be *symmetric* (linked halves), *cut on fold*, layered, and **graded** across sizes.
- Every piece has its own fabric and **particle distance**.

### 3.2 Meshing [doc + paper snippets + inferred]
- Each 2D piece is turned into a **triangle mesh** (a quad option exists but is slower) whose average edge length is
  the **particle distance (PD)**: 0.8–700 mm; staff advise PD 20 mm while building, 5 mm to finish. [doc]
- A CLO patent describes exactly this: "modeling the 2D pattern with a mesh including a plurality of polygons, for
  example, triangles". [doc: US 12026836 snippet]
- [inferred] Internal lines and seam edges are *constrained edges* of the triangulation, so folds and seams sit on mesh
  edges. Each vertex keeps its **2D coordinate**: that is the cloth's rest shape *and* its UV for textures and prints.
  This is why prints line up exactly with the pattern.
- Users report PD < 5 mm makes fabric softer: [inferred] bending stiffness is not perfectly mesh-independent.

### 3.3 Arrangement [doc]
- The avatar carries **bounding volumes** (cylinders/shells around torso, arms, legs) with **arrangement points**.
  Placing a piece on a point *wraps* it onto that shell, already curved around the body, before the sim starts.
- Patent US 10733773 (snippet): "meshing patterns, positioning patterns around an avatar, determining whether the
  patterns intersect with the avatar, generating **intersection removal force**, and performing the draping".

### 3.4 Sewing [doc]
- A seam links two (or M:N) segment groups; lengths may differ (ease is spread proportionally).
- [inferred, standard practice] At simulate time each seam is a set of vertex pairs pulled together by stiff
  springs/constraints whose rest length is 0; the pull is ramped so pieces fly together without tangling. Once
  closed, sewn vertices behave like one welded line. Seams are drawn as "threads" in both windows.
- Newer patents: automatic sewing / predicting sewing from pattern blocks (US 12371830, US 2024/0411956). [doc]

### 3.5 Physics model [doc for parameters, paper/inferred for maths]
Fabric parameters (Property Editor ▸ Physical Property):

| Parameter | Meaning | Maths it maps to |
|---|---|---|
| Stretch weft / warp | resistance along cross-grain / grain (lower number = more elastic; most fabrics 0–66 on CLO's scale) | per-triangle **anisotropic** in-plane stiffness, measured in the 2D pattern's grain frame |
| Shear | resistance on the bias | in-plane shear stiffness |
| Bending weft / warp | stiffness of folding along each direction | dihedral-angle bending between adjacent triangles |
| Buckling ratio / stiffness | how easily it folds once compressed (silk ≈ 100 %, denim ≈ 0 %) | Choi–Ko: under compression, switch from stretch response to a softer post-buckling bending curve |
| Density (g/m²), thickness, friction, internal damping, air drag | mass, collision offset, contact | mass matrix, collision radius, Coulomb friction |
| Non-linear stretch curves | Fitting mode; measured stress–strain curves | stiffness rising with strain |

Measured values come from CLO's **Fabric Kit** / emulator: 220 × 30 mm strips cut on weft, warp and bias; measure
weight (gsm), thickness (mm), cantilever bending and stretch force (kgf). Staff say the conversion to internal values
is "complex" and not documented. [doc]

### 3.6 Solver [doc for settings, paper/inferred for method]
- Settings: **time step** (e.g. 0.033 s) × **substeps** (e.g. 10 → 0.0033 s effective), **CG** stop by fixed
  iteration count or residual. Presets: **Normal** (default), **Fitting / accurate fabric** (non-linear curves, PD 5),
  **Animation / stable**, **GPU**. [doc]
- [paper/inferred] Each substep: build forces + Jacobians from all triangles, bends, seams, collisions; solve
  `(M − h·∂f/∂v − h²·∂f/∂x) Δv = h·(f + h·∂f/∂x·v)` with preconditioned CG (Baraff–Witkin 1998); integrate. Big time
  steps stay stable; that is why CLO can use stiff, nearly inextensible woven fabric.

### 3.7 Collision [doc snippets + inferred]
- Cloth ↔ avatar (avatar is a skinned mesh; collision thickness / skin offset settings), cloth ↔ cloth
  (self-collision, layers), with **layer** and **sub-layer** order to tell which piece is outside.
- [inferred] BVH / spatial hashing, proximity + continuous checks, plus an untangling pass (the "intersection
  removal force" above). GPU mode is less reliable exactly here (layered/folded seams). [doc]

### 3.8 Avatar [doc]
- Parametric avatars resized by typed measurements (linked values move together), with a pose/skeleton,
  arrangement points, bounding volumes, fitting-suit, and motion files for animation. Imported OBJ/FBX bodies usually
  can't be resized.

### 3.9 Fit evaluation [doc]
- **Strain map** (% stretch from the 2D rest shape), **stress map** (kPa), **fit map** (where strain reaches the
  fabric's limit), **pressure map** (contact pressure on the body). One at a time, click to read values.
- All four fall straight out of the solver state: strain = per-triangle deformation gradient against the 2D rest
  triangle; stress = strain × stiffness; pressure = contact force ÷ area. [inferred]

### 3.10 Live 2D ↔ 3D [doc]
- Edit a point in 2D while simulating → the 3D garment updates live. [inferred] The piece is remeshed, old 3D
  positions are carried over by mapping each new vertex to the old triangle under it in 2D (barycentric), then the
  sim continues. This is CLO's signature feature and why it feels like "draping a real pattern".

---

## 4. How our app works today (gap analysis)

| Stage | CLO | Uran today (`src/lib/cloth`, `studio/_features`) | Gap |
|---|---|---|---|
| Pattern | free CAD, segments, internal lines | parametric drafting from measurements (`draftPattern`) | fine: our strength. Missing: explicit **seam graph** type (which segment sews to which) |
| Mesh | triangle mesh from each 2D piece at PD | regular grids (`gridGeometry`) shaped over the *sewn* torso | **big**: no true 2D-pattern mesh |
| Rest shape | the **flat 2D pattern** | the already-assembled surface (`createClothState` uses sewn positions as rest) | **biggest**: fabric doesn't "know" its pattern, so it can't show real ease, pull or strain |
| Arrange + sew | pieces placed on bounding volumes, pulled together by seams | pieces built pre-sewn analytically (`armholeShape`, `sleeveFrame`) | missing (fine for a preview, wrong for general garments) |
| Solver | implicit Euler + CG, anisotropic triangles, buckling bending | XPBD distance constraints on a cage, 5 iterations, fixed 1/120 s | upgrade to triangle-based anisotropic XPBD (§6) |
| Fabric | weft/warp/bias stretch, bending, buckling, gsm, thickness, friction | 7 presets with compliances tuned by eye (`fabricPresets`) | needs physical units + grain direction |
| Collision | avatar mesh + self-collision, layers | analytic ellipse torso + capsule limbs (`projectBodyCollision`, `projectLimbCollision`), limited cloth–cloth | needs general body SDF + self-collision |
| Fit maps | strain / stress / fit / pressure | none | easy once rest = 2D pattern |
| Live editing | edit 2D during sim | spec change rebuilds the whole garment | remesh + carry-over |
| Files | zprj/zpac/zfab | browser autosave of the spec (`useDesignAutosave`) | own JSON garment format, glTF export |

## 5. Target architecture for Uran (same shape as CLO, web-native)

```
src/lib/garment/   pieces + seam graph (pure data, from draftPattern)          ── "zpac" equivalent
src/lib/mesh/      triangulate piece at PD, constrained seam/internal edges, UV = 2D cm
src/lib/arrange/   bounding cylinders from bodyProfile; wrap each piece by PieceId
src/lib/cloth/     solver: triangles (stretch/shear), bends (+buckling), seams, collisions, friction
src/lib/fit/       strain / stress / pressure per triangle → colours + legend values
studio/_features/  hooks: useClothWorker (runs solver in a Web Worker), useFitMap, useLiveRemesh
```

- **Solver in a Web Worker**, positions shared with the render thread via `SharedArrayBuffer` (needs COOP/COEP
  headers in `next.config.ts`) or transferred `Float32Array`s each frame. React never touches per-vertex data.
- **One file = one job** fits naturally: `buildStretchConstraints.ts`, `solveTriangleStretch.ts`,
  `solveDihedralBend.ts`, `solveSeams.ts`, `buildSpatialHash.ts`, `solveSelfCollision.ts`, `strainOfTriangle.ts`...
  each under 150 lines, each unit-tested in `tests/cloth/` like today.

## 6. Key technical decisions (recommendations)

1. **Solver: keep XPBD, not CLO's implicit CG — for now.** XPBD (Macklin 2016) with *small steps* (Macklin 2019) is
   unconditionally stable, needs no linear solve, parallelises on the GPU by graph colouring, and is what our code
   and tests already use. Replace edge springs with **per-triangle anisotropic StVK / strain constraints** measured in
   the 2D grain frame (warp = pattern y, weft = x, bias = shear) and **dihedral bending with a buckling switch**
   (lower bending compliance under compression, Choi–Ko style). Revisit an implicit Newton + PCG solver only if
   stiff wovens still stretch at our budget.
2. **Rest shape = 2D pattern.** Every triangle stores its rest 2×2 matrix from the pattern in metres. This alone
   unlocks strain maps, real ease and correct grain behaviour.
3. **Mesher:** constrained Delaunay with refinement to the target PD (a small library such as `cdt2d`, or our own
   ear-clipping + Steiner points). Seam edges resampled so paired seams have matching vertex counts (ratio = length
   ratio, which also models ease). Budget: ~5–8 k vertices per garment on CPU in a worker at 30+ fps; WebGPU later
   for 30 k+.
4. **Collision:** body as a signed distance field sampled once per body change (a 3D grid around the mannequin built
   from `bodyProfile` + arm capsules) + skin offset = fabric thickness; self-collision by spatial hash on vertices
   with radius = thickness; friction by position correction (as today).
5. **Sewing:** zero-rest-length XPBD constraints, compliance ramped from soft to stiff over ~0.5 s, then the pair
   is welded (merged) for stability.
6. **Fabric units:** store physical values (gsm, thickness mm, stretch N/m warp/weft/bias, bending µN·m warp/weft,
   buckling %, friction) and convert to compliances in one function (`fabricToCompliance.ts`). Seed presets from
   published KES/FAST ranges for jersey, poplin, linen, denim, wool, silk, satin; validate with a **drape test**
   (circular swatch on a disc → drape coefficient), the same idea as CLO's zFab Draper.
7. **Determinism:** fixed step, fixed iteration count, seeded start → same drape for the same spec, so tests can
   check numbers.

## 7. Build plan (phases, each shippable)

| Phase | Deliverable | Proof it works |
|---|---|---|
| **1. Garment data** | `GarmentPiece` + `Seam` types; `draftPattern` also outputs the seam graph (front side ↔ back side, sleeve cap ↔ armhole, ...) | unit test: every seam's two lengths match within intended ease |
| **2. Pattern mesher** | triangle mesh per piece at PD, UV = 2D cm, seam vertices paired | tests: area of mesh = area of piece; no triangle below min angle; paired counts equal |
| **3. Arrange** | bounding cylinders from `bodyProfile`; pieces wrapped by `PieceId` | visual + test: no vertex inside the body at t = 0 |
| **4. Solver v2** | triangle stretch/shear (anisotropic), dihedral bend + buckling, seams, SDF body collision, friction, in a worker | tests: hanging swatch stretch < fabric limit; drape coefficient ordered silk < jersey < denim; tee sews closed in < 3 s |
| **5. Fit maps** | strain / stress / pressure overlays with legend and click-to-read (CLO §3.9) | test: slim fit shows higher chest strain than oversized |
| **6. Self-collision + layers** | spatial hash, layer order (neckband over bodice, sleeves over body) | no interpenetration in a folded-sleeve test |
| **7. Live 2D ↔ 3D** | spec/pattern edit → remesh → barycentric carry-over → keep simulating | changing chest by 2 cm updates the 3D in < 1 s without a restart |
| **8. Fabric physics in units** | physical fabric fields, presets, Pro sliders | drape-test table per fabric |
| **9. GPU** | WebGPU compute path (graph-coloured XPBD), CPU fallback | same results within tolerance; 4× more vertices at the same fps |
| **10. Files + export** | `.uran.json` garment file (zod-checked), glTF export with UVs | round-trip test |

Phases 1–5 already give the CLO experience that matters most for our users: *a pattern drafted from my
measurements, sewn on my body, with a map of where it's tight*. Avatar posing/animation, rendering polish and
grading follow later.

**Rules reminder for the build:** no copying CLO assets, names, icons or file formats; check patents (§9) before
shipping any method that closely matches one; every new UI string in both `mn` and `en`.

## 8. Risks

- **Browser compute:** CLO runs native C++/CUDA. We must keep meshes small and use workers/WebGPU.
- **Fabric data:** without a measurement kit our fabric numbers are estimates; label the sim a *preview*.
- **Scope:** general free-form CAD (CLO) is far bigger than parametric drafting (us). Keep drafting as the input.

## 9. Patents to review before shipping (CLO Virtual Fashion, assignee) [doc, snippets only]

US 10733773 (meshing, arranging, intersection-removal force, draping) · US 12026836 (polygon mesh of 2D patterns
for 3D clothes) · US 9679409 (realistic clothing simulation) · US 12371830 (pattern block matching + automatic
sewing) · US 2024/0411956 (automatic sewing simulation) · US 12376638 (pattern duplication) · US 12718455 (web
garment rendering). The general methods we plan (Delaunay meshing, XPBD, seam constraints, SDF collision) are
textbook and long published, but claims should be checked by someone qualified.

## 10. Visual behaviour, from two CLO screen recordings (analysed 2026-12-08)

Two short user-supplied clips (vertical, 16 s and 25 s): *"Creating a Ruffle Top in CLO"* and *"Creating a Virtual
Outfit with CLO3D and Blender"*. Read as frames (1 per s, 4 per s around sewing). Frames are kept in `clo3d-frames/` with the video author's
permission (obtained by our team), for internal reference only:

- `clo3d-frames/outfit-arranged-pieces-threads.jpg`: flat pieces arranged around the avatar, colour-coded seam ladders, sewn result
- `clo3d-frames/outfit-sleeves-cuffs-drag.jpg`: sleeves arranged out from the shoulders, cuffs/hem band pre-wrapped, selection + grab dot
- `clo3d-frames/ruffle-sewing-darts-gathers.jpg`: darts as open diamonds closing to a line, ruffle fan of threads, gathers forming, elastic line
- `clo3d-frames/ruffle-posing-selection.jpg`: skeleton pose gizmo, translucent yellow selection, internal lines in red
These are observations of what is on screen; the "why" column is our reading.

### 10.1 What the user sees, step by step

| Moment | On screen | What it tells us |
|---|---|---|
| **Arranged, not sewn** | Pieces float *around* the avatar before simulating: trouser panels as big flat sheets in front of and behind the legs; sleeves sticking out from the shoulders along the arm direction; cuffs, hem band and collar already **curled into cylinders** around wrist, hip and neck; a ruffle strip laid out as a wide flat ring away from the body. | Arrangement = flat pieces placed on body-part shells (§3.3). Bands are pre-wrapped, not flat. Nothing is "morphed"; the pattern starts as itself in 3D. |
| **Sewing threads** | Each seam is drawn as a **ladder / fan of straight lines**, one rung per paired point, from one piece's edge to the other's. Every seam has its own colour (green, red, blue, purple fans). Darts show as open diamond gaps filled with blue rungs. | Seams are point-pair constraints, and the app draws every pair. Colour per seam makes it readable which edges go together. |
| **Simulate** | In ~1–2 s the pieces fly in, overshoot slightly, wrinkle, then settle. Darts close into a single red line. The long ruffle edge sewn to the shorter neckline **gathers into ruffles by itself**. | All shaping is emergent: gathering = seam length ratio (M:N), darts = seams inside one piece. No hand-made folds. |
| **Elastic / shirring** | A wavy red internal line at the ruffle top and bright yellow bands on the sleeves pull the fabric in, making puffs and shirring. | Internal lines can carry an elastic (shrink) ratio: a constraint whose rest length is shorter than the 2D length. |
| **Internal lines** | Pleat, dart and seam-style lines drawn in **red** on the 3D cloth (trouser front pleats, sleeve seam, skirt hem line). Selected segment in **blue**. | Lines live on the mesh in 2D coords, so they follow the cloth. |
| **Selection** | The picked piece turns **translucent yellow with a bright outline**; the grab point is a **blue dot**. The user drags pieces/points (sleeve, cuff, collar, hem band) *while the sim runs*, and the cloth follows and re-settles. | Interactive "pin and drag" is part of the sim loop, not a separate edit mode. |
| **Avatar posing** | Skeleton overlay with green joint balls and a rotation **trackball gizmo** at the shoulder; arm raised, cloth follows. | The avatar is rigged; pose changes re-collide the garment. |
| **Look of the viewport** | Matte white or chrome avatar, soft studio light, ground grid, contact shadows; default fabrics in flat pastel colours (pink, light blue, orange) per fabric, fairly glossy. | Fast real-time shading; per-fabric colour is a teaching aid (§4 of `clo3d.md`). |
| **Penetration** | A white blob where the avatar's chest pokes through the cloth for a moment, gone after settling. | Collision is resolved over several frames; brief poke-through is normal while settling. |
| **Final** | Separate photoreal render (soft fabric textures, sheer chiffon, fur in Blender), and a walking animation of the finished outfit exported to Blender. | Viewport ≠ final render. Exported mesh + motion goes to other tools. |

### 10.2 How our studio compares today

| CLO look | Uran now | Change |
|---|---|---|
| Pieces start flat *around* the body, then physics sews them | `ExplodablePart` morphs each piece linearly between its flat shape and a pre-computed sewn shape | Phase 3 (arrange) + Phase 4 (solver): start from arranged flat pieces, let seams pull. Until then, make the explode path go *flat beside the body → wrapped → sewn*, not a straight morph. |
| Colour-coded ladder threads per seam, fading as seams close | stitches shown when sewn, seam/cut lines when flat | Draw one rung per paired seam vertex, one colour per seam (use `--piece-*` / new seam tokens), fade by rung length. Cheap and very readable. |
| Gathers, darts, shirring emerge from seam ratios and elastic lines | only the tee, no gathers or darts in 3D | needs the seam graph with length ratios (Phase 1) and elastic internal lines (rest length × ratio). |
| Bands pre-wrapped as cylinders | neckband built as a ring (`buildNeckbandPiece`) | already similar; keep, and do the same for cuffs/waistbands of dress, skirt and trousers. |
| Translucent yellow selection + outline + grab dot; drag during sim | shared `PieceId` selection highlight | adopt the translucent-highlight + outline style; add pin-and-drag once the solver runs in a worker. |
| Rigged avatar with pose gizmo | arms posed from the sleeve (`armPose`), no user posing | later: a few preset poses (A-pose, arms down, walking) before a free gizmo. |
| Settling animation of 1–2 s | cloth step runs at fixed 1/120 s | show the settle live; users read "it's simulating" from the motion. |

### 10.3 Visual rules to copy (behaviour, not CLO's look)

1. Show the garment *being sewn*: arranged → threads visible → pulls closed → settles. Never jump-cut to the result.
2. One colour per seam for threads; the same colour on the 2D pattern edges.
3. Shape comes from the pattern (length ratios, darts, elastic), never from hand-sculpted 3D.
4. The selected piece is translucent and outlined in both views.
5. Internal lines (darts, pleats, fold lines) are drawn on the 3D cloth.
6. Fast viewport shading for working; a separate "photo" render is a later, optional extra.

---

## Sources

- CLO / Marvelous Designer docs: [Edit Simulation Properties](https://support.clo3d.com/hc/en-us/articles/30201166554649-Edit-Simulation-Properties) · [MD Simulation Properties](https://support.marvelousdesigner.com/hc/en-us/articles/47358125463321-Simulation-Properties) · [Fabric Kit Manual](https://support.clo3d.com/hc/en-us/articles/360041074334-Fabric-Kit-Manual) · [Fabric guide (attachment)](https://support.clo3d.com/hc/en-us/article_attachments/360002837947) · [Determining Stretch Weft/Warp](https://support.clo3d.com/hc/ja/community/posts/4413157823513-Determining-Stretch-Weft-Stretch-Warp) · [Optimal particle distance](https://support.clo3d.com/hc/en-us/community/posts/360002728827-The-optimal-value-of-a-particle-distance-PD) · [zFab Draper results](https://zfabkit.clo3d.com/zfab-draper-results) · [CLO vs VStitcher vs Style3D](https://www.clo3d.com/explore/clo-vs-vstitcher-vs-style3d-pattern-to-render-workflow)
- CLO API: [developer.clo3d.com](https://developer.clo3d.com/) · [API list](https://developer.clo3d.com/list.html) · [API scenario](https://developer.clo3d.com/scenario.html) · [SDK CMake note](https://support.clo3d.com/hc/en-us/articles/360017616633)
- CLO-SET: [closet.viewer.js](https://github.com/jindili/closet.viewer.js) · [3D Viewer](https://support.clo-set.com/hc/en-us/articles/45303153968537-3D-Viewer) · [Embed](https://support.clo-set.com/hc/en-us/articles/45303129473305-Embed-on-Website)
- Jobs: [R&D Software Engineer](https://freehire.me/jobs/software-engineer-r-d-clo-virtual-fashion-nlslpmf6) · [New Grad R&D](https://startup.jobs/software-engineer-new-grad-rd-clo-virtual-fashion-3222864) · [Senior Software Developer](https://www.instahyre.com/job-384251-senior-software-developer-at-clo-virtual-fashion-bangalore/) · [Junior C++ Developer](https://empllo.com/jobs/view/clo-virtual-fashion-junior-software-developer-c-3583626)
- Company: [Academy award press release](https://prnewswire.com/news-releases/marvelous-designer-and-jaden-oh-honored-at-2024-academy-sci-tech-awards-302073522.html) · [CG Channel](https://www.cgchannel.com/2024/01/marvelous-designer-creator-wins-sci-tech-academy-award) · [CB Insights](https://www.cbinsights.com/company/marvelous-designer)
- Papers: [Stable but Responsive Cloth (Choi & Ko 2002)](https://researchr.org/publication/ChoiK02%3A4) · [Qualoth based on it (80.lv)](https://80.lv/articles/qualoth-tools-for-realistic-cloth-creation/?amp=1) · [Baraff & Witkin 1998](http://www.cs.cmu.edu/afs/cs.cmu.edu/user/baraff/www/papers/sig98.pdf) · [Ju et al. 2024, params from static drapes](https://onlinelibrary.wiley.com/doi/10.1002/cav.2265) · [CLO3D down-jacket study](https://www.researchgate.net/publication/358724242_CLO3D-Based_3D_Virtual_Fitting_Technology_of_Down_Jacket_and_Simulation_Research_on_Dynamic_Effect_of_Cloth) · [Position-based stiffness study](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10820360/) · [KAIST garment fitting using CLO](https://gclab.kaist.ac.kr/publications/CG2013.pdf) · [GPU cloth (Lan et al. 2024)](https://arxiv.org/abs/2403.19272v4) · [XPBD (Macklin 2016)](https://matthias-research.github.io/pages/publications/XPBD.pdf) · [Hohenstein: digital materials](https://www.functionalfabricfair.com/content/dam/sitebuilder/rna/functional-fabric-fair/portland/docs/education-on-demand/Digital%20Materials%20for%20Realistic%203D%20Simulation%20Hohenstein.pdf.coredownload.382189857.pdf)
- Patents (index): [Justia — CLO Virtual Fashion](https://patents.justia.com/assignee/clo-virtual-fashion-inc) · [US 10733773](https://patents.google.com/patent/US10733773B2/ko) · [US 9679409](https://patents.google.com/patent/US9679409B2/en) · [US 12026836](https://patents.justia.com/patent/12026836)
