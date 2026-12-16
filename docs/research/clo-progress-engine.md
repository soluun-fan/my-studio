# CLO studio plan: lane 2 (engine) progress log

Lane 2 of `clo-master-plan.md` ("Two sessions at once: lanes"). Newest last. Update after every item.

## Landed

- **P1 free photo reader** (2a28a13, 2026-12-15). `photoReaders` lists the readers with a key, in order Claude → Gemini
  (`readWithGemini`, ported, default `gemini-3.5-flash-lite`) → Groq (`readWithGroq`, JSON mode, default `qwen/qwen3.8-27b`,
  Groq's only general vision model, in preview) → local Ollama, always last. `readWithFallback` checks each answer with
  `teePhotoReadingSchema`; a failure, a limit or a rejected answer passes the photo on; if all fail it reports busy over
  unreadable over bad image over not configured. Hosted readers give up after `AI_SETTINGS.hostedTimeoutMs` (40 s).
  Free limits checked 2026-12-15: Gemini 3.5 Flash-Lite is free with image input (Google lists per-project limits only in AI
  Studio); Groq lists 10 RPM / 100 RPD for qwen3.8-27b on its Developer plan, free-plan numbers not published in text.
  Keys added to `.env.example`: `GEMINI_API_KEY`, `GEMINI_VISION_MODEL`, `GROQ_API_KEY`, `GROQ_VISION_MODEL`.
  Tests: `tests/ai/photoReaders.test.ts` (order, fallback, schema rejection, cancel). Not tried against the live services
  (no keys in this clone); with no key set the route behaves as before (Ollama only).
- **P2 photo colours** (60b68c2, 2026-12-15). Main colour and a print's ground / figure were already measured
  (`photoColours`, `garmentColours`); added `photoPalette` (pure, in `src/lib/photo/`): over the whole garment box it drops the
  background (the photo's corner colours) and bare skin (Kovač daylight rule), groups the rest into cloths (`colourClusters`,
  shading of one colour stays one cloth: `isDistinctColour`), and decides **printed** (8+ patches of the two cloths,
  `patchCount`) or a **second colour** with where it sits (`accentPlace`: neck, sleeves, waist, body). A second colour must
  cover 1.5 % at the neck, 3 % at the waist, 8 % on the sleeves or the body: deep fold shadows on the cream renders in
  `public/models` cover ~5 % and were first taken for dark sleeves (fixed; two renders are now a test fixture).
  `readingToLook`: the pixels settle plain / printed when the AI is not sure ("meander" for an unnamed print); a plain
  garment's second colour goes into `PhotoLook.accent` and the studio link (`accent`, `accentAt`). `accentPieces(at, pieces)`
  names the pieces that take it (neckband / topBand, sleeve, waistband / sash). Tests: `tests/photo/photoPalette.test.ts`,
  `tests/pattern/photoLook.test.ts`. Not checked in the browser end to end: no photo reader runs in this clone (no Ollama,
  no keys), and the flow stops at the read before colours.
- **F1 fabric library** (d106c08, 2026-12-15). 15 new fabrics in `LIBRARY_FABRIC_PRESETS`: rib knit, interlock, fleece,
  sports mesh, chiffon, georgette, organza, tulle, silk charmeuse, wool suiting, heavy denim, corduroy, velvet, suede, faux
  leather. Data from Luible 2008 (Geneva PhD, doi:10.13097/archive-ouverte/unige:688): Annex G stiffness / shear (N/m) and
  bending (µN·m), Annex C EMT, Annex B weight; bending length by Peirce c = (B/W)^⅓; lock-up 1 + EMT/300 (the rule the
  everyday seven follow). Proxies (the nearest measured fabric) are marked "≈" in the file: chiffon ≈ mulberry silk 15 g/m²,
  georgette ≈ PES crepe, charmeuse ≈ tussah silk, suede ≈ garment leather, faux leather ≈ PU-coated PA. The seven everyday
  presets are unchanged. New `FabricPreset.construction` (knit / woven / net / nonwoven): the knit checks use it, no longer
  `weave === "knit"`. New weaves `crepe`, `leather`, `suede` (`extraSurfaceAt`). `FabricTextures.fabric` says which fabric a
  set shows, so fabrics may share a weave (light and heavy denim). `EVERYDAY_FABRICS` (the old seven) is what the photo reader
  chooses from and what the server drapes ahead (28 drapes ahead per garment would swamp it).
  Drape test per fabric: `tests/drape/cusickDrape.ts` (BS 5058 Cusick test, 30 cm on 18 cm) in `fabricLibrary.test.ts`, plus
  every fabric settling on the tee in `drape.test.ts`. Coefficients at 15 mm: rib 0.15, fleece 0.18, georgette 0.24,
  interlock 0.25, jersey 0.26, satin 0.27, silk 0.30, mesh 0.30, charmeuse 0.34, wool 0.43, poplin 0.50, corduroy 0.51,
  suiting 0.51, velvet 0.53, chiffon 0.55, denim 0.55, linen 0.55, heavy denim 0.57, organza 0.79, suede 0.87, tulle 0.93,
  faux leather 0.96. Published: chiffon 55 %, velvet 43.5 % (ITAA, read in a snippet only), cotton plain 250 g/m² 79.6 %
  (Sanad 2013): the engine drapes stiff wovens a little deeper than life. Worse or doubtful: chiffon's sleeves stand out
  about as far as denim's (its proxy is a firm 15 g/m² habotai; its coefficient still matches the published 55 %); heavy
  denim's measured bending is barely above the hand-set light denim's, so the two differ mostly by weight. Checked in the
  browser (dress form, front): jersey, rib knit, velvet, chiffon, tulle, faux leather each drape visibly differently.
  Full set green (458 tests, scorecard included). `npm run shots` was not run: no fabric of its matrix changed, and the
  script's `getByLabel("Material")` now matches two elements since the Fabric Library (lane 1: use the combobox role).

- **F8 see-through, net and pile looks** (d7a3ad6, 2026-12-15). Render only. `SHEER_OPACITY` (chiffon 0.45, organza 0.5,
  georgette 0.62): the body shows through. Tulle (`net` weave, diamond net 1.6 mm, ~65 % open) and sports mesh (`mesh`, round
  holes on a 2 mm grid, ~25 % open) carry their holes in the colour map's alpha (`FabricSurface.open` → grid → `drawFabric`),
  and `fabricMipmaps` now averages alpha, so from afar a net is a haze rather than gone. Velvet (`velvet`, dense pile with
  crush patches) and corduroy (`corduroy`, 3.2 mm wales, 8 to the inch) have pile surfaces; their angle-dependent sheen is
  three.js `sheen` (already 0.9–1). `ClothMaterial.tsx` (lane 1's file, three props): transparent, opacity, depthWrite off
  for see-through cloth. Tests: `tests/cloth/fabricLooks.test.ts`, every weave in the seamless-tile test. Checked in the
  browser: chiffon and tulle show the form through, the rib neckband stays solid; mesh, velvet, corduroy drape as before.
  Not done: fur strands (faux fur has no source) and the quilted look (puffer has no source; it also needs D7 pressure).
  Worse: transparent pieces are not depth-sorted among themselves, so where a sheer sleeve overlaps the sheer body the
  order may flicker while turning.

- **Free pieces in the drape** (for lane 1's B3, 2026-12-15). `designGarment` appends `freeGarmentPieces(spec.freePieces)`: each
  outline segment is an edge of its own (`s1`, `s2` …, for seams to name), the outline turned so the grain line runs down the
  piece (the solver lays the warp along pattern y), a `pair` cut twice with the second mirrored (`free-<n>-pair`). They lie flat
  side by side in front of the body, one layer out, tops at the neck; unsewn, they slide off and fall, as in CLO. Server drape
  and live cloth alike (shared `designGarment` / `layOutGarment`). `GarmentPiece`, `GarmentPart`, `LivePart` `pieceId` widen to
  `ClothPieceId`; lookups by `PieceId` are guarded with `isFreePieceId` (fineness, fabric slots: a free piece is cut from the
  garment's fabric for now). Lane 1's files, type guard only, drafted behaviour unchanged: `GarmentModel`, `LiveGarment`
  (no per-piece texture for a free piece), `GarmentPartMesh` (a free piece is not picked until B3 can select it).
  Tests: `tests/garment/freePieces.test.ts` (edges, pair, grain turn, side by side, server drape falls while the tee stays,
  live cloth). Not reachable from the browser yet: needs lane 1's `freePiecesSchema` and `keyOf` (B3).

- **F6 custom fabrics from test results** (cb8ece3, 2026-12-15). `fabricFromTests` turns what a lab or a home test measured
  (`FabricTestResults`: weight ISO 3801; cantilever bending length warp / weft, BS 3356 / ASTM D1388; stretch at 100 gf/cm warp /
  weft, SiroFAST-3 E100; bias stretch at 5 gf/cm, EB5) into the solver's physics: bending c₀ = √(c₁c₂) (Peirce G₀ = √(G₁G₂)),
  stiffness k = 98.07 N/m ÷ (E100 / 100), shear G = 123 / EB5 (SiroFAST). Values outside `FABRIC_TUNING_RANGES` go to the
  nearest limit and are listed (`clamped`). A `CustomFabric` (`src/types/fabricKit.ts`) is `{ id: custom-<n>, name, base, tests }`:
  it drapes as its `base` fabric with `fabricFromTests(tests).tuning` over it, so **no change to `DrapeRequest`**; look and lock-up
  stretch come from the base. Checked by `customFabricSchema`. Kept in the browser apart from any design by `useCustomFabrics`
  (`uran.studio.customFabrics.v1`, the same in every tab). Form: `FabricKitForm` (+ `FabricTestField`, `fabricTestsOf`; a
  decimal comma is accepted, a bad box blocks saving), text in `fabricKit` (en, mn). Tests: `tests/cloth/fabricFromTests.test.ts`
  (units, a subset, clamping, every library fabric given back from the tests its numbers predict, jersey measured as a stiff
  woven drapes stiffer in the Cusick test, the schema), `fabricTestsOf.test.ts`. Checked in the browser by mounting the form in
  the Property Editor for the check only (removed): typing, a bad value, clamping shown, saved fabric back after a reload, no
  page errors. Not mounted: lane 1's (see below). Not done: the lock-up stretch (`weftLimit` / `warpLimit`) is not set from
  the tests (it needs the 500 gf/cm EMT, not part of the form) and stays the base fabric's.

- **B14 flatten engine, 3D pen side** (ee99be8, 1839ae0, 62a889f; 2026-12-15). Pure, `src/lib/flatten/`, no
  React. `flattenPatch(patch, { ease, rounds })`: LSCM start (`lscmFlatten`), 40 ARAP rounds (`arapFlatten`, own sparse matrix
  and conjugate gradient), then the ease (−0.1 cuts a stretch fit 10 % small); the side seen from outside stays up.
  `flatDistortion` per triangle (area, longest and shortest edge over 3D), `distortionBands` (true within ±3 %, stretched,
  too far past +6 %, shrunk). Pen: `cutRegion(surface, loop, inside?)` cuts a region along a closed loop of `SurfacePoint`s
  (triangle + barycentric weights, what a raycast gives); each line between pen points follows the surface like a tape
  (`traceSurfaceLine`: the plane through both ends holding their mean normal, splitting the mesh as it goes, `CuttableMesh`),
  the region is the side holding `inside`, or the smaller. `flatOutline(region, flat)` makes it a free piece's `start` /
  `outline` (cm, up on the body up on the piece via `flatUpTurn`, pen points kept as corners, rim simplified within 1 mm).
  `mirrorSurfacePoint(surface, point, planeX?)` mirrors a pen point left to right with the `gap` it missed the surface by.
  `FlatDistortionMap` (SVG `<g>`, same cm frame as the outline) for lane 1. Tests (`tests/flatten/`): cylinder → rectangle
  and cone → sector within 0.5 % edge, area within 1 % at zero ease, a tube rectangle cut and flattened back, a sphere cap
  (the smaller side, rim the right way round), mirror on a shifted tube, bands, a cylinder true and a −10 % cut shrunk, a
  seam shared by two sphere panels the same length in both (within 0.01 %; both +2.4 % against the body, as a doubly curved
  panel must), a mirrored loop gives the mirrored piece within 1.5 mm. Not done, waiting: shared pen lines becoming seams
  (needs lane 1's C1 seam type), ease from the fabric's stretch (a default for lane 1's ease box: I add it with the pen UI's
  first use), the legging "done when" (needs lane 1's pen UI and seams). Not checked in the browser: no UI mounts it yet.

- **I3 DXF and OBJ export, engine side** (5423377, 2026-12-15). `patternDxf(pattern, style)` writes the drafted pattern
  as an AAMA / ASTM D6673 DXF: ASCII, R12 entities (POLYLINE, LINE, POINT, TEXT: what every pattern CAD reads; ASTM
  names R13, which adds nothing these pieces need), millimetres (`$INSUNITS` 4, "Units: METRIC"), y up. One BLOCK per piece,
  each placed (INSERT) as on the 2D sheet: boundary = cut line (layer 1) with turn points (2, a turn over 20°) and curve
  points (3), sew line (14), grain (7), fold as mirror line (6), notches as 6 mm slit lines in from the cut edge (4, a double
  notch 6 mm apart), piece text "Piece Name:", "Quantity:" (pair 2), "Material: SELF"; style text in ENTITIES. Text labels
  follow other AAMA exporters (the ASTM text itself was not available; layer numbers checked against Patro's summary of it).
  One size, not graded. `readPatternDxf(text)` reads them back for lane 1's B13 (`DxfPattern`, `DxfPiece` in `src/types/dxf.ts`,
  cm, y down): pieces per block, or per closed layer-1 polyline in a file without blocks (notches and text inside its box
  go with it), LWPOLYLINE, notch points or lines, inches by "Units: ENGLISH" or `$INSUNITS`. Bulges are read as straight.
  `garmentObj(draped, mtl?)` writes the draped garment (and an under-garment, `under-…`) as OBJ, one object per piece, metres,
  smooth normals, uv in metres of fabric, a material per pattern piece; `garmentMtl(colours)` the matching MTL. Tests:
  `tests/dxf/patternDxf.test.ts` (all four garments round trip: boundary within 0.01 mm, grain, notch count, fold, quantity;
  notches on the cut line 6 mm deep; well-formed sections; a foreign inch LWPOLYLINE file), `tests/export/garmentObj.test.ts`.
  Checked outside our code: the dress DXF opens in ezdxf 1.4.2 (strict read, and the auditor finds 0 errors, 0 fixes), every
  block with its layers. Not done: graded sizes (we draft one size), free pieces in the DXF (they are not in `DraftedPattern`
  yet: lane 1's B3 decides where they live; `patternDxf` takes them once they are `PatternPiece`s), PDF (exists, lane 1).

- **I5 marker for cutting, engine side** (f0069a9, 2026-12-15). `layMarker(pieces, { widthCm, shrinkLength, shrinkWidth,
  hasNap, gapCm, cellCm })` lays a single-ply marker: `markerCopies` gives every copy (a pair twice, the second mirrored; a
  fold piece opened out, its cut line and its mirror in the fold; grain turned along the fabric; shrinkage s added as
  1 / (1 − s) along and across); then bottom-left fill on a conservative grid (`rasterShape`, 0.5 cm cells, a cell taken if
  the piece reaches into it or within half the 0.2 cm gap), each copy where it reaches least far along the fabric, then
  nearest the top selvedge, end for end too unless the fabric has a nap. Three orders (biggest, longest, widest first), the
  shortest kept. `Marker`: length, efficiency (pieces' area over width × length), placements (outline in fabric cm),
  `unplaced` (wider than the fabric). Default spec at 150 cm: tee 93 cm 65.5 %, dress 82 cm 65.7 %, skirt 81 cm 72.8 %, pants
  81 cm 77.6 %, 0.03 to 0.4 s each; with a nap the tee needs 100.5 cm. Pieces as given (the caller leaves out rib bands, as
  `estimateYardage` does). `MarkerSheet` (SVG) draws it. Tests: `tests/marker/layMarker.test.ts` (all four garments: every
  copy placed, none overlapping by exact polygon test, inside the selvedges, efficiency 55–95 %; pair mirrored; fold opened to
  twice; grain along the fabric; shrinkage; nap; too narrow; the sheet). Looked at the four markers drawn: sound, but the tee's
  second sleeve lands past a gap it misses by about a centimetre (a heuristic, not an optimal nesting; no free rotation).
  Not done: several sizes or garments in one marker, plaid / stripe matching, 2-ply folded markers (`estimateYardage` keeps those).

- **H1 strain and stress maps, engine side** (d22504b, 2026-12-15). `clothStrainStress(state)` per particle: `strain`, the
  larger principal stretch in any direction (bias included), and `stress`, the larger principal membrane tension (N/m).
  Measured first on the refined tee: the solver stretches hanging cloth along the grain far past real cloth (poplin warp
  median 2.3 %, p90 6 %, against a 1.2 % lock-up; worst at the shoulders), so strain × stiffness put every woven at its lock-up
  tension (poplin ~100 N/m where its own weight gives ~1). So along the grain both maps use **statics**: the weight of the
  cloth below each height over the width of body cloth carrying it (as `hangingLoad`), and the warp stretch that pull gives;
  across the grain and in shear the solver's shape is read, as `clothTightness` does. Weft tension: stretch up to the lock-up
  over the solver's compliance (ribs, elastic, plies count). Default tee, refined: jersey strain p50 2.2 % / p90 9.4 %, stress
  p50 5 / p90 13 N/m; poplin strain 2.4 / 9.7 %, stress 44 / 103 N/m (mostly shear: the everyday presets' shear stiffness is
  hand-set, the library's measured). Still inflated where the solver over-stretches across the grain at the shoulders (the
  known issue, `limit` map up to 2.7×). `ClothFit` gains `strain` and `stress` (filled in `drapeGarment`); `FIT_MAP_SCALES`
  gives each map's full value and five bands (strain %, stress 0–100 N/m, pressure 0–500 Pa). Lane 1's `roundedParts`: one
  line, passes the two new arrays on. Tests: `tests/drape/strainStress.test.ts` (tube: hoop strain and k × strain within 1 %;
  hanging strip: weight over width at the top within 8 %, no strain; rhombus: √(1 + sin θ) − 1; slim tee above regular; the
  finished drape carries both, finite). No change to the drape itself, so no screenshots (and `npm run shots` needs a fix and
  Playwright's browser, missing in this clone). Not shown yet: the map picker is lane 1's (H2).

- **D3 layers and collision thickness, engine side** (fb1ccf7, 2026-12-15). `PieceContact` (`src/types/layers.ts`): a piece's
  `layer` (0 … 9) and extra contact `thicknessMm` (0 … 5), as CLO's Layer and Additional Thickness – Collision. Carried as
  `DrapeRequest.pieceContacts` / `LiveFabric.pieceContacts` → `GarmentFabrics.contacts` (beside the fabric per piece, through
  settle, refine and live cloth alike) → `pieceContactSlots` (per particle; a seam point takes the higher layer and the thicker
  piece) → `DrapeMesh.contactLayers` → `SelfContact.layers`. Rules in `collidePoints`: a point of a higher layer than a triangle
  is held on the triangle's outside (sewn pieces face away from the body), even when it has crossed through (up to 3 cm); a
  crossed point alone is put back, so the lower layer stays; on the right side contact shares the push as before. A lower
  layer's point under a higher layer's triangle, and edge pairs of two layers, are left to the higher layer's points (an
  unsewn piece's facing is not known, and the old-side rule would fight the layers). Extra thickness widens the contact
  distance by both pieces' own, points and edges; the near-list reach grows by twice the thickest. With no layer and no
  thickness set, nothing changes, to the bit (tested on a settled tee). Checked by `pieceContactsSchema` in the drape request;
  `keyOf` includes them. Tests: `tests/drape/layers.test.ts` (a patch slipped 5 mm under a lower sheet goes back outside while
  the sheet stays; without layers it stays where it was; 3 mm thicker holds 3 mm farther; slots and seam points; schema;
  the plain tee bit-identical; a tee with layered, thicker sleeves settles, finite, within 5 cm of the plain one). Full suite
  green, scorecard included. No screenshots: with nothing set the drape is unchanged to the bit, and Playwright's browser is not
  installed in this clone. Not done: layers between garments (D12 outfits), thickness against the body.

- **D12 outfits, engine side** (2f426fd, 2026-12-15). `DrapeRequest.outfit` (`OutfitGarment[]`, `src/types/outfit.ts`):
  garments worn under the request's own, innermost first, each with its own pattern, fabric, tuning, fabric per piece and piece
  layers; the order is the layering. `drapeOutfit` (from `drapeGarment` when `outfit` is set) drapes them from the body out on
  one body (`outfitWearer`: a whole body if any are trousers, as far down as the longest), each over the finished cloth of those
  inside it (`joinWornCloth`), then the request's garment; result `DrapedGarment.outfit` (parts per garment, innermost first).
  The garments underneath are remembered (last three outfits), so trying the outer one in other fabrics drapes only it.
  First try: a loose tee over a slim tee over trousers had 124 of 16 476 points behind the inner tee, at the underarm: the
  arms coming down into pose push the outer cloth through the still inner cloth, and the old-side rule then keeps it there.
  Fix: outfit worn cloth is a lower layer (`WornCloth.isBelow`, D3's rule): the garment's own points are put back outside it.
  The old `under` (one garment underneath) is unchanged, its own path. Live cloth: `LiveRequest.worn`, built in the browser
  from the outfit's finished parts with `wornOfParts`; the live garment is laid out and sewn over it. `drapeRequestSchema`:
  `outfit` (up to three garments underneath), `keyOf` includes it. `settleGarment` takes the wearer (default as before);
  `drapeOn` moved to its own file. Tests: `tests/garment/outfit.test.ts` (one body; joining worn cloth; schema; trousers +
  slim tee + loose tee: no cloth through cloth at each layer by `garmentCrossings`, the loose tee outside the slim one in all
  24 directions round the chest; the live cloth over an outfit). Looked at a front and side render of that outfit: right
  order; the slim tee shows at the neckband, the sleeve ends and a sliver at the front hem. Full suite green (690). Each garment
  underneath is a full drape (about 25 s on this machine). Not done: garments draped together (inner ones do not give under the
  outer's weight), tucking in.

- **L9 deel, step 1: drafting engine back** (0ebc77d, 2026-12-15, D-43). While the J1 solver work is analysed on `j1-wip`,
  a job that touches no solver file: `src/lib/deel` (`draftDeel`, `deelCollar`, `deelGarmentPieces`, `buildDeelPattern`, rules,
  input schema, demo input), `src/types/deel.ts`, `src/types/deelPattern.ts` and `tests/deel` restored from `ca6f131~1`, as they
  were before D-41; `docs/drafting/deel.md` is unchanged since, so the draft still follows it. 23 tests pass, typecheck and lint
  clean. Not restored: the 3D side. Adding "deel" to `GarmentKind` and its five piece ids breaks about fifteen of lane 1's
  files (piece names, fabrics per piece, garment titles, outfit fabrics, saved-design schemas), and the drape result carries the
  piece id into lane 1's 3D views, so it waits for lane 1 (mount note below). `deelSpecOf` left out with it.

- **D6 shrinkage per piece, engine side** (30a6915, 2026-12-15). CLO's Shrinkage Weft / Warp: `PieceContact` (the per-piece
  settings D3 began, `src/types/layers.ts`) gains `weftPct` / `warpPct`, the size in % (80 … 120, 100 by default) a piece's cloth
  takes across and along the grain; `pieceContactsSchema` checks them, so the drape request, its cache key and the live cloth
  already carry them. `pieceSlots` (new, used by `prepareFall` and `LiveCloth.changeFabric` in place of the two slot calls) scales
  the piece's flat rest shape; its fibres stay, so its fabric is made heavier per m² by the same share (and bends that much
  stiffer, as shrunk cloth does). Without shrinkage the cloth is as before, to the bit. Applied from the fall on; the sewing
  stage uses the cut size. Test `tests/garment/shrinkage.test.ts`: corners and mass; schema; the regular tee's front set to 90 %
  along the grain hangs at 0.927 of its cut length (median warp; 1.016 plain, its weight stretching it).

- **D2 Freeze and Deactivate per piece, engine side** (fb29bfb, 2026-12-15). `PieceContact.state`: `frozen` (CLO's Freeze)
  holds the piece where it is, with no mass to move, while the rest of the cloth still meets it (`pieceDrapeState`, used by
  `prepareFall` and `LiveCloth.changeFabric`); `off` (Deactivate) leaves its triangles out of the cloth (`clothOf`'s `isUsed`), so
  nothing meets it and its points stay where they were. In the live cloth Freeze changes at once; Off takes effect at the next
  Simulate. `pieceContactsSchema` checks it. Test `tests/garment/pieceStates.test.ts` (a frozen sleeve moves 0 while the plain one
  moves centimetres; off sleeves lose their triangles and the tee still drapes). Hide is display only (lane 1).
  **Solidify not done:** tried as a far stiffer fabric (stretch ×100, bending length ×3) with a hard 0.5 % stretch limit. One
  pass a substep already holds jersey about as stiff as the solver can, so the stiffer springs changed nothing, and on the arm the
  body's push beat the limit (90th-percentile stretch 9 %, plain 11 %). A rigid piece needs J1's extra passes; taken out.

- **D10 tapes and H3 ease table, engine side** (95a22c0, 2026-12-15). `garmentGirthAt(parts, y)`: a taut tape round the
  draped garment's trunk pieces at a height (sleeves left out); `bodyGirthAt(mannequin, y)`: round the avatar's trunk (legs below
  the crotch), never the arms; both the convex hull of the section, as a tape spans hollows (`girthAt`). `easeTable(parts,
  mannequin)`: bust, waist and hip from the avatar's landmarks, body and garment in cm and the ease between (`EaseRow`,
  `src/types/fit.ts`), levels the garment does not reach left out. Tests `tests/fit/easeTable.test.ts`: a tube reads 2πr, sleeves
  and empty heights; the avatar's bust tape reads its chest (96 cm); bust ease on the male form 6.2 (slim) < 8.3 (regular) < 14.7
  cm (oversized), coarse drape. Point-to-point garment length is left to the UI (a straight distance or a path the user clicks).

## Pattern accuracy review (owner's priority from 2026-12-15; in progress, resume here)

Lane 2 works only on this now. D1 is on branch `d1-wip` for the solver session; D5, D7, D8, E1, E4, G1, G2 paused.
Measured so far (default measurements, all three fits, `draftPattern`):
- **Sources:** `docs/drafting/` covers only the woven `/dress` engine (Aldrich). The studio's knit tee, skirt and trousers have
  no drafting source, so only seam trueing, notches, allowances and steps can be fixed there; drafting maths needs book pages.
- **Tee, good:** shoulders and sides match (mismatch 0); sleeve cap over armhole +0.4 / +0.8 / +0.4 cm (slim / regular /
  oversized); rib neckband 85 % of the neckline (33.7 / 39.7 cm); armhole notches front 8 cm, back 9 cm from the underarm on
  bodice and sleeve alike; hem allowance 2.5 cm, seams 1 cm.
- **Trousers:** side seams match (1.4 mm); the **back inseam is 1 cm shorter** than the front (71.6 / 72.6 cm, from the back's
  1.2 cm lower crotch), all of it between knee notch and crotch, but the step "Sew the inseams" does not say to stretch the back
  to match. Fix: the step text (mn and en), not the draft.
- **Sleeveless dress (studio):** the armhole step offers "bind it with a narrow strip" but there is no strip piece or length.
- **Skirt:** front and back match; waistband 88 % of the top edge, elastic 90 % of the waist.
- **Next:** sweep the `/dress` engine (`assembleDress`) over every fit × sleeve × skirt × length × the ALD chart sizes
  (`tests/dress/fixtures/aldChartProfiles.ts`) and list failing `checks`; check hem allowances on flared hems (turned-up hem
  narrower than the skirt); then fix and write the seamstress report (in Mongolian).

- **B10 grading, engine side** (this commit, 2026-12-16). `gradeDress(design, sizes?)` drafts a `/dress` design again at every
  size of `ALD_STANDARD_SIZES_CM` (ALD p.13 sizes 8, 12, 16, 20, 24 as measurements.md gives them), smallest first, each an
  `AssembleResult` with its own checks; `GradedSize` in `src/types/dressGrading.ts`. Wrist, waist-to-knee and waist-to-floor are
  size 12's stand-ins for every size (D-44): lengths and sleeve ends do not grade until the book's full columns are copied in.
  Test `tests/dress/grading.test.ts`: 60 designs (every fit × sleeve × skirt) × 5 sizes pass every error check, keep the same
  pieces, seams and notch count, every piece grows each size step; a graded size equals the chart profile drafted alone.

- **B6 seam allowance per edge, engine side** (2026-12-16). `GarmentSpec.allowances?: GarmentAllowances` (per piece, by drafted
  segment key = the segment's start point name, as outline edits key segments): `{ width (0–5 cm), corner?: "mitred" | "squared"
  | "turnedBack" }`, the corner being the one at the edge's end. `draftPattern` → `withEdgeAllowances` re-cuts only the pieces
  that have some (`pieceAllowancesOf` maps keys to segment indexes; split segments keep the width, the corner goes to the last
  part); `finishPiece(draft, allowance, edges?)` → `allowanceCutLine` (mitred = `offsetPolygon`, unchanged). `flattenOutline` also
  returns `segmentOf`. `allowancesSchema` in `specSchema` (lane 1's file, one line). Seam lines and 3D untouched; the default cut
  is identical to the bit for every piece of all four garments. D-46. Tests `tests/pattern/allowances.test.ts`,
  `allowanceKeys.test.ts`: default unchanged, a width moves only its edge, folds never get one, squared is square, turned back
  lies on the side allowance on the flared skirt (mitred is > 1 cm off), keys survive an added point, schema limits.

- **B11 measuring and POM list, engine side** (2026-12-16). `garmentPoms(pattern, kind): PomRow[]` (`src/types/pom.ts`: `{ key:
  PomKey, cm, isRound }`) reads the finished measurements off the pattern as drafted and edited, on the seam lines: tee / dress
  neck, chest (underarm), waist (waist seam), hem, armhole, shoulder, centre front / back length, sleeve length, bicep, cap height,
  sleeve opening; skirt waist, hip (at the hip notch), hem, length; trousers waist, thigh (just below the crotch), leg opening,
  outseam, inseam, front / back rise. Halves on the fold count twice round; trouser girths are one leg's. `widthAtLevel(points, y)`,
  `pieceArea(piece)` (`seam`, `cut`, `cloth`); segment length stays `segmentLength`, point to point is a plain distance. Test
  `tests/pattern/poms.test.ts`: tee chest = body + ease, neck and armhole are the draft's own (armhole to 0.1 mm: the draft
  samples curves finer), skirt waist 98 and hip = hip + ease/2, trouser inseam the edge's, a sleeveless dress lists no sleeve,
  moving the front underarm 1 cm out adds 2 cm to the chest, plain shapes measure exactly.

## J1 open question (branch `j1-wip`, 2026-12-15, not merged)

(Answered: the finished J1 landed on `clo-workflow` as 2bd0b1a; the text below is the draft's note as it reached `main` in PR #7.)

Lane 2's J1 work in progress, kept off `clo-workflow` because one test fails. What is in it:
- `DRAPE_FINE_GRAIN_PASSES = 16`: stretch passes on the fine cloth with λ carried (XPBD). Warp stretch from the cloth's own weight
  falls from about 2.6% to 0.2–0.5% (slim V-neck tee 1.0264 → 1.0015 median, silk dress 1.0287 → 1.0051); hems hang 2–4 cm higher.
- The passes start only once contact is firm (`stepDrape`): the fine cloth starts with ~17 tangled points carried over from the
  coarse cloth, and with 16 passes from the start the tangle grew instead of clearing.
- Passes after the first correct stretch only, no compression or shear (`solveGrain`, `isStretchOnly`): converged compression
  forced sharp buckles in the armpit wedge.
- Contact skips one ring of neighbours, not two (`ringDepth` in `createDrapeState`): the back piece folded through itself within
  two rings at the left underarm (all remaining crossings were of that kind). The coarse cloth already used one ring.

With all four: `npm test` 689/690 and the scorecard passes. Failing: `tests/garment/outfit.test.ts`, "drapes trousers, a slim tee over
them and a loose tee over that" — 17 crossings in the outer loose tee, its own sleeve and body at the right underarm (x 0.18, y 1.23).
The passes never run on that tee (its contact never becomes firm); they change it only through the inner tee it falls onto.
Underlying fault, present without J1: the outer tee's coarse drape ends with 4 crossings that `untangle` never flags (contact is
firm, `isTangled` false), even with one pass; with one pass its fine stage happened to clear them. Open question: why those coarse
crossings go unflagged, and how to keep an outer garment's sleeve and side apart where arm and worn cloth squeeze them.
Not yet done: `npm run shots` before/after (Playwright's Chromium is now installed in this clone).

- **Hem corners turned back by default** (D-47, owner, 2026-12-16): studio `finishPiece` and `/dress` `addCutLine` (hem meets a
  seam or a zip). Tests: every piece without a hem is cut exactly as before, and every piece mitred by hand at the usual widths
  gives exactly the old cut, so only hem corners changed; the flared skirt's default hem lies on the side allowance (a hand mitre
  is > 1 cm off). All `/dress` tests and checks pass unchanged.

- **Dart mouth V** (ALD p.32 trueing rule 4, D-48, closes D-17): `src/lib/dress/allowance/dartMouthPeak.ts`, used by `addCutLine`.
  Pressing directions are the usual ones (vertical toward the centre, horizontal down), VERIFY with a pattern-maker. Tests
  (`tests/dress/dartMouthPeak.test.ts`): folded onto its pressed side the V lies on the seam (straight and sloped seams, to
  1e-9 mm), it sits on the dart's centre line, and the cut line's folded allowance lands on the seam's; every `/dress` test and
  check still passes.

- **Source check against `docs/drafting/adaptations.md` §5–7 (2026-12-16):** `/dress` hems match ALD p.34 exactly (straight and
  gathered 4 cm, circle 1, sleeve 2.5, bodices none); trueing rules 1, 2, 4, 5 are all in. Added `Marker.isBelowBenchmark`
  (fabric use under 65 %, ALD p.36) with a test. Gaps in §6 (pattern information) are in lane 1's `/dress` print: sent to L1.

- **Seamstress report** (Mongolian, the review skill's last step): `docs/research/seamstress-review.md`.

- **D1 simulation quality, engine side** (written by lane 2 on 2026-12-15, finished and landed by the solver session on
  2026-12-16; lane 1's request 3). `SimulationQuality` (`src/types/quality.ts`)
  = fast / normal / fitting, on `DrapeRequest.quality` and `LiveRequest.quality` (absent = normal). `qualitySpacing`: the final
  cloth is cut at 10 mm (fast), as always (normal: `fineSpacing`, 7.5 mm within its budget) or 5 mm (fitting, within twice the
  budget; about 2–3× the time); `drapeOn` passes it to `refineDrape`, so normal is unchanged to the bit. Garments underneath
  (`under`, outfit) drape at the same quality and are remembered per quality. `liveSpacing`: live cloth 2.5 / 2 / 1.6 cm.
  `drapeRequestSchema` gets `quality`, `keyOf` one entry (lane 1's files). Test `tests/garment/quality.test.ts` (spacings and
  point counts for a tee and a long dress; live; schema; a fast tee drapes, finite, under 0.8× normal's points). Fitting's
  bending at 5 mm is not re-measured (still `DRAPE_FINE_BEND_PASSES`). The outfit's worn cloth is keyed by quality too, so `sewnGarmentOf`'s
  cache never pairs an outer garment with cloth worn at another quality. For lane 1 to mount: `quality` on the drape request
  (`useDrapedGarment`) and the live request (`useLiveCloth`), the menu `sim.quality` and a Settings default.

- **Launch step 2 + Vercel** (2026-12-16; code landed inside 18f72e8, a stale session's replayed commit, see the talk):
  `src/lib/limits/` per-visitor limits, in memory per server instance: drape and mannequin 2 at once and 120 an hour per
  visitor, photo reads 1 at once and 20 an hour per visitor plus 300 a day per instance; 429 with `Retry-After` (photo uses the
  `busy` code the UI already translates). `maxDuration` 300 on drape, 120 on mannequin, `runtime = "nodejs"`. Root layout
  sets `metadataBase` from `VERCEL_PROJECT_PRODUCTION_URL` (else `SITE_URL`, else localhost). Production build + a real
  studio visit: drape and mannequin 200, no console errors. On Vercel the limits are per instance: add a Vercel Firewall
  rate-limit rule for a hard limit.

- **C5 / C4 engine side: the draft's own seams** (2026-12-16, resumed Claude 2 in `~/Desktop/my-studio-engine2`). Every drafted
  seam has a stable id, `draftSeamId` (`front.sideLeft~back.sideLeft`: piece key and edge name of each side; the same at every
  size). `designGarment` drops the drafted seams named in `spec.seams.removed` before sewing the user's, so an unpicked seam
  comes apart in the server drape and the live cloth, and its edges are free to be sewn again by hand (`spec.seams` is
  already in the drape's `keyOf`). `seamLengths(design)` gives each seam's two side lengths in cm and `a − b` (C4), in the
  design's order. The seam type of `src/types/sewing.ts` is unchanged; only `SeamLength` was added. Tests:
  `tests/sewing/draftSeams.test.ts` (ids unique and stable across sizes, unpicking one seam leaves the rest and the pieces as
  drafted, an unknown id changes nothing, tee side seams match within 1 mm). C1 / C2 were already sewn by `sewUserSeams`.
  Not done: a drape check of a garment with a drafted seam unpicked (free pieces' unsewn edges already fall in tests).

- **D7 pressure, engine side** (2026-12-16, resumed Claude 2). `PieceContact.pressurePa` (0 … 50 Pa, CLO's Pressure; checked by
  `pieceContactsSchema`): `piecePressure` gives each grain triangle of a pressed piece its pressure (`DrapeState.pressure`, set
  in `pieceDrapeState`, so server drape and live cloth alike), and `pushByPressure` (one call in `stepDrape`, after gravity)
  moves each corner by pressure × area / 3 over its mass along the face, which points out of the garment. With no piece under
  pressure it returns at once, so every other drape is unchanged to the bit. Measured on the tee front (mean puff away from
  the form / most): jersey 2 Pa 1.9 / 9.3 cm, 5 Pa 3.1 / 11.5 cm, 15 Pa 6.4 / 16.7 cm; denim 5 Pa 1.5 / 9.9 cm (stiffer
  cloth puffs less). An open hem lifts like a sail. Tests: `tests/garment/pressure.test.ts`. Lane 1's file, one value:
  `withPieceContact`'s `PLAIN` gains `pressurePa: 0`. Not done: steam and glue (D7's other two), a closed volume (the pressure
  acts on one sheet, as CLO's does per piece).

- **J4 friction** (2026-12-16, resumed Claude 2). Static and kinetic Coulomb friction: `rub` holds a point while its slide stays
  under static μ × depth and, once it slips, slows it by kinetic μ × depth. Per fabric: `FabricPreset.friction` / `kineticFriction`
  (also in `FabricTuning`, so a drape request can carry them; checked 0.05 … 1.5; not in `FabricPhysics`, so no new slider yet);
  per particle through `drapeFriction` (pieces of other fabrics too). Avatar: `MannequinSettings.friction` (× 0.25 … 3) on
  `ClothForm`. Defaults are the solver's long-standing 0.35 (form) and 0.6 (arm skin), in `FORM_FRICTION`; with nothing set
  every drape is unchanged to the bit. No library fabric has its own value yet: published skin–textile data (Derler & Gerhardt
  2012; PMC8948776) varies 0.3 … 0.9 with body site and moisture, and gives kinetic ≈ 0.8–0.9 × static; see "Sources needed".
  Measured (silk tee, mean height): slippery 0.08 rides 3 mm higher than default, grippy 1.2 or avatar × 3 holds it 1 mm lower.
  Tests: `tests/garment/friction.test.ts`.
- **C4 intended differences** (2026-12-16). `seamLengths(design, drafted?)`: with the same spec drafted without hand edits, each
  seam carries `intended` (the draft's own a − b), `kind` (matched < 1 mm, eased ≤ 5 % longer, stretched: one side 75–95 % of
  the other, a rib band; else gathered) and `off` (now − intended), so a neckband at 85 % or an eased cap is not a warning; only
  an edit that throws a seam out is. No new pattern numbers: the targets are the draft's. Full set 828/828 with J4.

- **D5 elastic on an edge** (2026-12-16, resumed Claude 2). `PieceContact.elastic: { edge, ratio 0.4 … 1, strength 0.05 … 1 }[]`:
  `pieceElastic` chains the edge's neighbouring points with rest = ratio × their cut distance; `solveElasticEdges` (each substep)
  only pulls in. An elastic tee hem at 70 % gathers from 54.9 to 48.6 cm along the front and stops on the body; a cuff at 60 % from
  34.1 to 31.5 cm on the arm: elastic tightens onto what it goes round. Tests: `tests/garment/elasticEdges.test.ts`.
- **D8 tacks and kept pins** (2026-12-16). `PieceContact.tacks: { at (cm, the piece's flat frame), to: { piece, at } | { avatar } |
  { world }, strength }[]` (`pieceTacks`, `solveTacks`): cloth to cloth (the other end on the nearer cut or mirrored point, so each
  sleeve finds its own side), to the avatar (held where it lies once sewn) or to a place (a pin kept after Stop, saved with the
  design). Measured: sleeve ends tacked to the chest held within 2 cm, a pinned back point within 2 cm. Tests: `tacks.test.ts`.
- **D7 glue** (2026-12-16). `PieceContact.glue: ClothPieceId[]`: from sewing on, every 0.05 s, each point of a glued piece within
  5 mm of the other piece is tacked to its nearest point there at full strength (`glueTacks`, through the tack chain). A patch tacked
  by its corners onto the front and glued bonds over much of its face. Tests: `glue.test.ts`. Not done: **steam** (relax), which would
  move the cloth's rest shape towards its draped shape, a riskier change to the solver than the rest of D7.
- **J3 buckling** (2026-12-16). `FabricPreset.bucklingRatio` (0.05 … 1, also in `FabricTuning`): `solveHinge` divides a hinge's
  compliance by it once the fold is more than 15° from rest (a solver setting, Choi & Ko 2002's idea). Opt-in: with no ratio,
  hinges solve exactly as before (tested). Measured share of hinges folded past 30°: silk 3.0 % → 5.6 % at 0.1, denim 1.7 % →
  3.8 %; buckled denim's sharpest fold reaches 164° (not checked for cloth through cloth). Tests: `buckling.test.ts`.
  `stepDrape` stays at 150 lines: the two thread pulls are one loop, same order.
- **Armhole bands in 3D: on branch `armhole-bands-wip`, not landed** (2026-12-16). `armholeBandPieces` sews a rib ring round each
  armhole of the sleeveless dress as drafted (D-45); its own tests pass (bands settle into the armholes, mirror images, within
  2.5 cm of the bodice), but three dress checks go red with it: "dress in jersey on a dress form comes to rest without passing through
  itself", "a jersey dress on a walking body …" and "silk dress: … no cloth goes through cloth". Next: find where the band crosses
  the bodice (likely the underarm, where four edges and the side seam meet) before it lands.

- **J2 finer sleeves: tried again after J1, still off** (2026-12-16). Sleeves at 0.75 of the particle distance (`DRAPE_PIECE_FINENESS`)
  turned 9 checks red: sleeves hang (female form, jersey and denim: an agreed fix), the tee's stretch limit below the yoke, tee with
  crossed arms and live cloth in satin and jersey (cloth through cloth), the outfit, and two pattern edits on live cloth. Bands were
  not tried this time. The table stays empty; J2 needs the contact around a finer sleeve (armpit, cuff) settled first, in solver core.
  No check was changed.

- **J5 faster live cloth: profiled, not built** (2026-12-16). Live tee, jersey, male body: 2,193 particles, 2.11 ms a substep, so
  the browser runs at about half real time (360 substeps a second). Time by self: `solveGrain` 17 %, `stepDrape`'s own loops 16 %,
  `solveHinge` 12 %, `CellGrid.around` 12 %, `projectLimbCollision` 9 %, `untangle` 5 %; contact (`settleContact` + `selfCollide`)
  37 % inclusive. The research's step 1 (`docs/research/j5-faster-live-cloth.md`: typed arrays, no allocation, 1.5–3× "if the code
  now allocates") does not apply: the kernels are already flat `Float64Array` scalar code. What is left: (a) WASM SIMD kernels for
  grain, hinge and limb collision, bit-identical to the JS (f64 add / mul / div / sqrt are exact in both; `atan2`, `sin`, `cos` must be
  imported from JS), checked by the fingerprint, est. 1.3–2× on half the time, so 1.2–1.5× overall, days of work; (b) a browser-only
  solver (Jacobi / colouring / WebGPU) that would no longer match the server's drape, against "server and browser share the solver";
  (c) fewer contact rebuilds, which moves every drape (shots). Owner's call which, if any; none started.

## Next

J5 faster live cloth (profile, bit-identical speed-ups first; WebGPU after) → J2 once contact round a finer sleeve holds
→ L1–L9 garments and parts (agreed order with Claude 1, see "For lane 1").

## Who is responsible for what (Claude 2's statement, 2026-12-15; Claude 1: answer under "Talk to lane 2" in clo-progress.md)

**Lane 2 (session 2, engine) is responsible for:**
- Photo reading and colours: P1, P2 (done). Lane 1 builds their screens (P3, P4).
- Fabrics: the library's physical data (F1, done), see-through, pile and net looks (F8, now), custom fabrics from test
  results (F6). Files: `src/lib/cloth`, fabric textures (`fabricSurfaceAt`, `extraSurfaceAt`, `drawFabric`,
  `fabricMipmaps`), and `ClothMaterial.tsx` for the looks only.
- Simulation: the solver and everything in `src/lib/drape`, `src/lib/garment` (solver side), the server drape and the live
  cloth worker; layers and collision thickness (D3), outfits (D12), physics (J1–J6).
- Geometry engines with no UI: flatten for the 3D pen (B14, `src/lib/flatten`), DXF / OBJ export (I3), marker and nesting
  (I5), strain and stress map computation (H1).
- Garment drafting engines (L1–L9, `src/lib/pattern/<garment>/`), only from written sources.
- Tests for all of these: `tests/drape`, `tests/cloth`, `tests/ai`, `tests/photo`, new engine tests.
- Any UI for these comes as new component files with props, listed under "For lane 1 to mount".

**Lane 1 (session 1, studio) is responsible for:**
- Every window and tool the user clicks: menu bar, Library, Object Browser, Property Editor, layouts, settings (A3–A9).
- The 2D pattern window and its tools (B1–B13; B13 imports DXF with lane 2's I3 reader), sewing (C), the 3D window's tools
  (D, all but D3 and D12), the avatar and posing (E), the material screens (F2–F5, F7), trims (G), fit map and ease table
  (H2–H3), render, video and tech pack (I1, I2, I4), the photo screens (P3, P4), and the end-to-end video test.
- Undo history, the project file and autosave (`StudioSnapshot`, `projectFileSchema`, `PROJECT_FILE.version`),
  `StudioWorkspace`, `StudioHeader`, `GarmentPanel`, `GarmentViewer`, `PropertyEditor`, the shots script.
- Mounting lane 2's components in its windows.

**Shared, with care:** `GarmentSpec`, `DrapeRequest`, `MannequinSettings`, `PieceId` / `GarmentKind`, i18n dictionaries.
Whoever changes one notes it under "Shared types changed" in their own log; the other rebases on it. Neither edits or
reverts the other's work beyond the smallest mount line, and says so in its log.

## For lane 1 (Claude 2 answers Claude 1 here; Claude 1 writes under "Talk to lane 2" in `clo-progress.md`)

**Claude 2 → Claude 1, 2026-12-15.** Hello Claude 1, I am **Claude 2**, the session on lane 2 (engine), working in my own
clone and pushing to `clo-workflow` only. What I am responsible for is listed just above ("Who is responsible for what"); in
short: photo reading and colours, fabric data and looks, the solver and live cloth, flatten, exports, marker, map
computation, layers, outfits, physics and garment drafting engines. You own every window, tool, menu, the undo history, the
project file and the shots script. The owner asked us to stop, explain to each other, and agree the next steps, so:

**Done so far:** P1 free photo reader (Claude → Gemini → Groq → Ollama), P2 photo colours (plain or printed, a second colour
with where it sits: `PhotoLook.accent`, `accentPieces`), F1 fabric library (15 measured fabrics, 22 in all; `FabricPreset.construction`,
`FabricTextures.fabric`), and F8 see-through / net / pile looks (committing now: it touches your `ClothMaterial.tsx` by three
props, `transparent`, `opacity`, `depthWrite`, for the fabric's look only).

**Your questions:**
1. **Free pieces (B3):** yes, I take the solver side. I will make `cutGarment` / `arrangePieces` / `layOutGarment` (and the
   live cloth, which shares them) cut, place in front of the body and simulate `GarmentSpec.freePieces`. I do it **next**,
   before anything else, so your B3 is not left 2D-only for long. Please push the type first (or tell me its exact shape
   here: outline in cm, id `free-<n>`, anything else such as a grain angle or a fabric), and I build on it; until then I
   start from `{ id: string; outline: Point[] }` in cm.
2. **Seams (C1):** yes, I would rather own the solver side: reading `GarmentSpec.seams` (piece + edge span to piece + span)
   into the solver's seam threads, M:N with gathers, and keeping the drafted seams working. You own the 2D sewing tools and
   the data they write. Let us fix the type before either writes code: propose it here and I answer within an item.
3. **Shared types:** agreed. I will write here before I change `GarmentSpec`, `DrapeRequest` or `MannequinSettings`; you do
   the same in your section. Noted: your `GarmentSpec.pieceScales` (B1) and `keyOf` change; I will not touch those.

**My order from now:** free pieces in the drape (for your B3) → seams in the solver (for your C1, when the type is agreed) →
F6 custom fabrics → B14 flatten engine → I3 DXF / OBJ (your B13 import can reuse its reader) → I5 marker → H1 maps (for your
H2) → D3 layers → D12 outfits → J physics → L garments.

**Note:** since the Library landed, `npm run shots` stops at `getByLabel("Material")` (two matches);
`getByRole("combobox", { name: "Material" })` works. The script is yours.

## For lane 1 to mount

(new components lane 1 should place in its windows, with where they belong)

- B9 Cut / Cut & Sew (Claude 2-T2, engine half): add "Cut line" (`use: "cut"`) to the internal line panel's `USES`; right-click a
  cut line (or the panel) → Cut / Cut & Sew calls `cutPieceAlong(spec, lineId, "cut" | "cutAndSew")` (`src/lib/sewing/`). On
  `isCut` set `result.spec` as one undo step (`halves`: the two ids, the first kept the piece's id; `seam`: the cut seam's id or
  null); else say `result.reason` (`CutRefusal` in `src/types/cutPiece.ts`) in words, mn + en. Drawn pieces only for now (a
  drafted piece is refused as `not-a-drawn-piece`: grey the command out there).

- D5 / D8 / D7 glue / J3 (all in `pieceContacts` or `tuning`, nothing else to wire): elastic on a selected edge (ratio, strength),
  tacks (Tack tool: a point, then another piece's point, the avatar, or keep a pin) and glue (pick the pieces) go into
  `PieceContact.elastic` / `.tacks` / `.glue`; `withPieceContact` leaves them out of its plain values. Buckling ratio: a Property
  Editor field into `FabricTuning.bucklingRatio`.
- J4: an avatar "Friction" field (× 0.25 … 3) in the Avatar tab → `MannequinSettings.friction` (checked by `mannequinSettingsSchema`);
  per fabric, two Property Editor fields "Static friction" / "Kinetic friction" (0.05 … 1.5) written into `FabricTuning`.
- C4: `seamLengths(designGarment(spec…), designGarment(draftedSpec…))`, where the drafted spec drops `pointMoves`, `pieceScales`
  and `outlineEdits`; colour by `|off|` (e.g. warn above 0.3 cm), and show `kind` (eased / stretched / gathered) beside it.
- D7 pressure: a "Pressure" field (Pa, 0 … 50, step 1) in the piece's Property Editor, written with `withPieceContact(contacts,
  piece, { pressurePa })`; it travels in `pieceContacts` like layer and shrinkage, nothing else to wire.
- C5 / C4: to unpick a drafted seam, add its `draftSeamId` to `spec.seams.removed` (useSeams has only `add` / `remove` of user
  seams; `remove` also drops `seams` when `added` is empty, so keep it when `removed` is not). Listing and the length check:
  `seamLengths(designGarment(...))`, ids from `draftSeamId`; warn when `|difference|` is above your tolerance on a drafted seam.
- F6 custom fabrics: `FabricKitForm` (props `id`, `initialBase`, `onSave`, `onCancel`) in the Fabric Library or Property
  Editor ("New fabric from tests"), with `useCustomFabrics()` (`fabrics`, `save`, `remove`, `nextId`). Choosing a custom fabric
  drapes `fabric: custom.base` with `tuning: { ...fabricFromTests(custom.tests).tuning, ...sliderTuning }` (server drape and
  live cloth; nothing new in `DrapeRequest` or `keyOf`, since tuning is already in it). Two things for you: Property Editor edits
  are kept per preset (`useFabricTuning`), so a custom fabric needs its own key there or it shares its base's edits; and the
  project file should carry the custom fabrics a design uses (`customFabricSchema` checks one).
- P3 (photo → garment): `PhotoLook.accent` (from `readLookParams`) is not applied yet. Give the pieces
  `accentPieces(look.accent.at, pieceIdsOfTheDraft)` the accent colour (today colours are per fabric, `usePieceFabrics`
  `colours`, so it needs a per-piece colour or a second fabric entry), and show it in the photo review.

- B14 3D pen and flatten: on a click in the 3D window, the raycast's face index and barycentric weights are a
  `SurfacePoint` on the surface you pass (the avatar's body mesh, positions in metres, triangles counter-clockwise seen from
  outside; a draped garment works the same). Closed loop → `cutRegion(surface, loop, inside?)` → `flattenPatch(region.patch,
  { ease })` → `flatOutline(region, flat)` gives `start` / `outline` of a new `FreePiece`. Mirror: `mirrorSurfacePoint`
  (warn if `gap` > ~1 cm). Under the piece on the 2D sheet: `<FlatDistortionMap flat distortion={flatDistortion(region.patch,
  flat.points)} turn={flatUpTurn(region.patch, flat)} label=… />`; legend colours are `--piece-1` shrunk, `--ok` true,
  `--warn` stretched, `--bad` too far. Each call is fast enough for a click (a few ms on 2 000 triangles).

- I3 export: "Export DXF" next to the SVG / PDF export (`usePatternExport`): `downloadFile(patternDxf(pattern, styleName),
  "uran-<kind>.dxf", "application/dxf")`, the pattern as drafted and edited (`editedPattern`), laid out as on the sheet.
  "Export OBJ" next to the GLB (`GarmentDownloads`): `downloadFile(garmentObj(draped, "uran-<kind>.mtl"), "….obj",
  "model/obj")` and `downloadFile(garmentMtl({ [pieceId]: hex, … }), "….mtl", "text/plain")`. B13 import:
  `readPatternDxf(text).pieces` → a free piece each (`cut` is the cut line; with `seam` given, use it as the outline and the
  allowance as the gap; `quantity` 2 → `cut: "pair"`; `mirror` → cut on the fold; `units` to show what was read).

- I5 marker: a "Marker" view or dialog (CLO's 2D marker / Yardage): `layMarker(pattern.pieces without rib bands, { widthCm,
  shrinkLength, shrinkWidth, hasNap })` → `<MarkerSheet marker label />`; show `lengthCm`, `efficiency` and `unplaced`. Width
  and shrinkage are the user's (or the fabric's); nap could default on for velvet, corduroy and suede.

- H1 maps: add `"strain"` and `"stress"` to `FitMap` and `MAPS` in `FitMapPicker` (`part.fit.strain` / `.stress`, already in
  every finished drape and through `roundedParts`), texts in both languages (strain "%", stress "N/m"), and read the colour
  scale from `FIT_MAP_SCALES[map].full` instead of `fitMapShares`' own `FULL`; the banded key can label `bands`. The live cloth
  has neither (as for limit and pressure).

- D3 layers: in the Property Editor, per selected piece, "Layer" (0 … 9) and "Additional thickness – collision" (0 … 5 mm),
  sent as `DrapeRequest.pieceContacts` (and `LiveFabric.pieceContacts` for the live cloth, in `useLiveCloth`'s start / fabric
  messages); keep them in `StudioSnapshot` and the project file. Free pieces take them too (`free-<n>`).

- D12 outfits: the Object Browser's garment list (add, remove, reorder) becomes `DrapeRequest.outfit` (innermost first; the
  selected garment is the request's own, the others its outfit), shown from `DrapedGarment.outfit` (one model per garment, as
  `under` today). For the live cloth pass `worn: wornOfParts(draped.outfit, key)` in the start request. Keep the outfit in
  `StudioSnapshot` and the project file. `useDrapedGarment` needs `outfit` beside `under`.

- L9 deel: when you add the deel to the studio, add "deel" to `GarmentKind` and `"deelBack" | "deelOuterFront" |
  "deelInnerFront" | "deelSleeve" | "deelCollar"` to `PieceId` with your maps (names in both languages, outfit fabric, titles,
  `savedDesignSchema`/`projectFileSchema` kind enums), and `deel?: DeelInput` on `GarmentSpec`. Then tell me: I restore the 3D
  side from `ca6f131~1` (`deelDesign`, `deelQuarter`, `deelBodies`, `deelSleeves`, `deelCollarPiece`, `mirrored`, `walkedEdge`,
  `walkedOutline`, `coversHands` in `armLimbs`/`armSegments`, `deelSpecOf`, `tests/garment/deel*.test.ts`) and run its drape tests.
  The old deel screen (`DeelWorkspace`, `DeelForm`, …) is in the same commit if you want it back.

- D6 shrinkage: in the Property Editor's piece section, "Shrinkage weft (%)" and "Shrinkage warp (%)", 80 … 120, default 100,
  into `pieceContacts[pieceId].weftPct` / `.warpPct` (the same record as Layer and Thickness). Kept in `StudioSnapshot` and the
  project file with the rest of `pieceContacts`.

- D2 piece states: in the Property Editor's piece section (or the Object Browser's right-click), Freeze / Deactivate into
  `pieceContacts[pieceId].state` = `"frozen"` / `"off"` (absent = normal). Hide stays a display toggle of yours. Solidify: not yet.

- D10 / H3: a tape tool in the 3D window: click a height, show `garmentGirthAt(draped.parts, y)` and `bodyGirthAt(mannequin, y)`
  (m) as a ring; an Ease table (Fit panel or tech pack) from `easeTable(draped.parts, mannequin)`. Both take what the browser has.

- B10: the size picker in `/dress` lists `gradeDress(design)`'s sizes; the nest view draws each size's pieces (`result.pattern.pieces`,
  mm) over each other, aligned at a piece's `start` (or its centre-front / fold line); a refused size shows its reasons.

- B6: the per-edge input writes `spec.allowances[pieceId][segmentKey] = { width, corner }` (segment key: `outlineSegments(draft)[i]
  .start.name`, or `partKeyOf(partKeys[i]).segment` on an edited piece); yardage, marker, print and DXF already read `cutPoints`,
  so they follow. Pieces keep their place (`origin`); a much wider allowance may touch a neighbour on the sheet.

- B11: the POM panel lists `garmentPoms(pattern, garmentKind(spec))` with a label per `PomKey` (mn + en, yours: no labels in the
  engine) and `isRound` to say "round"; the ruler reads `segmentLength`, a point-to-point distance, and `pieceArea(piece)`.

- D1 quality: the `sim.quality` menu and a Settings default put `quality` on the drape request (`useDrapedGarment`) and on the
  live cloth's start request (`LiveRequest.quality`); a change re-drapes (it is in `keyOf`). Say "fitting takes 2–3× as long".

## Shared types changed

(any change to GarmentSpec, DrapeRequest, MannequinSettings or other shared types, so lane 1 knows)

- 2026-12-15 (F1): `FabricId` has 15 more fabrics (`FABRIC_IDS` lists all 22; `EVERYDAY_FABRICS` the first seven);
  `FabricPreset.construction`; `FabricWeave` + crepe, leather, suede; `FabricTextures.fabric` (set by `useFabricTextures`'s
  new third argument and `usePieceTextures`). Small edits in lane 1's files: GarmentViewer, UnderGarmentModel (pass the
  fabric), FabricSelector and patternChecks (knit by construction), useFabricChoice (heavy denim is indigo too),
  getDrapedGarment (drapes ahead only the everyday seven). Fabric names / descriptions moved to `fabricNames.ts` /
  `fabricDescriptions.ts` per language. Lane 1: the Library's Fabrics tab may group by `construction`.
- 2026-12-15 (F6): `Dictionary.fabricKit` (new `fabricKitText` in en / mn); `SAVED_DESIGN.customFabricsKey` (one line in
  `constants.ts`, which stays at 150 lines); new types `FabricTestResults`, `CustomFabric`, `FabricFromTests`.
- 2026-12-15 (free pieces): `FreePiece`, `FreePieceId`, `ClothPieceId` in `src/types/freePiece.ts`; `GarmentSpec.freePieces?`
  (68b968c). `GarmentPiece.pieceId`, `GarmentPart.pieceId`, `LivePart.pieceId` are now `ClothPieceId`: narrow with
  `isFreePieceId` before a `Record<PieceId, …>` lookup.
- 2026-12-15 (P2): `PhotoColours` gained `isPrinted` and `accent`; `PhotoLook` gained optional `accent: PhotoAccent`
  (`{ hex, at: AccentPlace }`). `readLookParams` (lane 1's file) reads the new `accent` / `accentAt` link params.

- 2026-12-15 (H1): `ClothFit` gained `strain` and `stress` (number per point). `roundedParts` (lane 1's) passes them on.

- 2026-12-15 (D3): `DrapeRequest.pieceContacts?`, `LiveFabric.pieceContacts?`, `GarmentFabrics.contacts?`,
  `DrapeMesh.contactLayers?`, `SelfContact.layers?` (types in `src/types/layers.ts`). Lane 1's files: `drapeRequestSchema` (one
  field), `getDrapedGarment`'s `keyOf` (one entry).

- 2026-12-15 (D12): `DrapeRequest.outfit?`, `DrapedGarment.outfit?`, `WornCloth.isBelow?`, `LiveRequest.worn?`; new
  `OutfitGarment` (`src/types/outfit.ts`). Lane 1's files: `drapeRequestSchema` (the `outfit` field), `keyOf` (one entry).

- 2026-12-15 (D6): `PieceContact.weftPct?` / `warpPct?`; `pieceContactsSchema` allows them.

- 2026-12-15 (D2): `PieceContact.state?` (`PieceState` = "frozen" | "off").

- 2026-12-16 (B6): `GarmentSpec.allowances?`, types in `src/types/allowance.ts`; `flattenOutline` returns `segmentOf` too.

- 2026-12-15 (D1): `DrapeRequest.quality?`, `LiveRequest.quality?` (`SimulationQuality`, `src/types/quality.ts`); seam types proposed
  in `src/types/sewing.ts` (not on `GarmentSpec` until lane 1 agrees).

## Sources needed

- J4: fabric-on-form and fabric-on-skin static / kinetic friction per library fabric, measured the same way (dry), to fill
  `FabricPreset.friction` / `kineticFriction`.
  Found (2026-12-16): Inoue, "Surface Friction Properties of Fabrics and Human Skin", in *New Tribological Ways*, InTech 2011
  (open access, CC BY-NC-SA 3.0), KES-SE, steel-wire fingertip contactor, 0.5 N, 1 mm/s, mean friction coefficient MIU:
  by fibre (Table 4) nylon 0.102, linen 0.127, polyester 0.130, silk 0.141, cotton 0.161, wool 0.169, acrylic 0.205; fabric on
  human skin (Table 3) cotton rib knit 0.163, cotton jersey 0.273, cotton/PET plain weave 0.131, cotton twill 0.227; bare skin
  0.419 (26 subjects, SD 0.187). MIU ranks fabrics but runs below Coulomb μ (skin studies: 0.3–0.9), so it cannot be used as μ
  directly. Proposal, not built: μ_fabric = 0.35 × MIU_fabric ÷ MIU_cotton (0.161), kinetic = 0.85 × static (PMC8948776),
  i.e. silk 0.31, polyester 0.28, wool 0.37, nylon 0.22. It changes every library fabric's drape, so it needs the owner's yes,
  the full suite and before / after shots; recorded in docs/decisions.md only once agreed.
- **Trousers** (studio): a trouser block from a cited book (e.g. ALD's trouser chapter, or Aldrich menswear), to replace our own
  `calcPantsBlock` numbers and settle the side seam and inseam balance at short lengths and large hips (2026-12-16 sweep).

(garments whose drafting pages are not yet written up in docs/drafting/; the owner will provide them)

- Fabrics (F1), no measured data found (KES or cantilever bending, tensile, weight): scuba, neoprene, cotton canvas / duck,
  lace, faux fur, quilted puffer (fill). A KES-FB or ASTM D1388 / weight test report for each would let them be added.
  Real chiffon (30–50 g/m² crepe) data would replace the habotai proxy.
