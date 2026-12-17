# CLO studio plan: progress log

What has landed from `clo-master-plan.md`, newest last, and what is next. Update after every item.

## Phase 0

- **Fabric look in the Property Editor** (WIP commit 2d92c5d, finished 2026-12-15). Relief, sheen, roughness and texture scale per
  fabric, render only. Checked: denim close-up ("Fabric detail") before and after relief 3 / scale 3 and relief 0 / scale 0.5:
  the twill changes, the folds and silhouette do not, and no new `/studio/drape` request is made. Scaled maps are clones
  (`useScaledTextures`): the shared texture is never changed (only the clone's `repeat`), clones share the uploaded picture and
  are disposed when the scale or fabric changes. Full set on 2026-12-15: 318/330; the 12 failures were all timeouts while the machine was overloaded (load average ~230 from
  system disk-image processes). None of them touch the look or the history. Re-run on a quiet machine.

## Phase A

- **A1 Undo / redo**: one history (`useEditHistory` over `StudioSnapshot`, `useStudioHistory`) of spec (style, size, point
  moves), fabric, physical properties, looks, fabric per piece, colours, avatar and pose. A press of the pointer or a burst of
  keys is one step (`currentGesture`), so a slider or handle drag undoes at once; what the page restores on load is the start,
  not a step. Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl+Y (text fields keep the browser's own undo). Edit menu and header buttons
  name the edit ("Undo fabric look"); greyed when there is nothing. New state that the user edits must be added to
  `StudioSnapshot` and to the restore in `useStudioHistory`.

- **A2 Project file**: File menu with New project (Ctrl/Cmd+Alt+N; browsers keep Ctrl+N), Open (Ctrl+O), Save (Ctrl+S), Save
  as (Ctrl+Shift+S) and up to 8 recent projects kept whole in storage (`uran.studio.recent.v1`). The file is JSON
  (`projectFileSchema`: app, version 1, name, savedAt, design, fabrics, avatar), checked with the autosave's own schemas.
  Chromium writes back to the file opened or saved (File System Access API); other browsers download and upload. A broken,
  foreign or newer file changes nothing and says why. Opening or New is one undoable step. New keeps the avatar (it is the
  user's figure). Unit-tested (save, open round trip; broken, foreign and newer files). Browser-checked 2026-12-15: save (download), open
  (file input), undo / redo after open, recent, a broken file (nothing changes, plain message), New and undo of New.

- **A3 Menu bar**: File, Edit, View, 2D Pattern, 3D Garment, Avatar, Materials, Sewing, Render, Animation, Settings, Help.
  A command store (`createCommandStore`, `StudioCommandsProvider`): windows register what they can do now (simulate, tools,
  views, picture, turntable, GLB, poses, avatar type, fabric resets, colourway, theme, language, construction study); every
  command not built yet is greyed. Single-key shortcuts come from the catalogue only (Space, Q, W, E, A, Z, 1/2/3, + − 0, ?).
  Shortcut sheet (Help ▸ Keyboard shortcuts or ?). Bar layout: menus at their own width, view switch icons-only below
  1536 px; checked at 1180, 1280 (Mongolian) and 1600 px. The "Ruffle top" header link moved to Help, SVG export to File.

- **A4 Library window**: first tab of the left column (opens by default), with Garments (4 kinds and the 3 models), Avatars
  (body / dress form × woman / man), Poses (5), Fabrics (swatches from the texture engine), Projects (recent), Trims greyed
  until G. Thumbnails are drawn by the engine: the server's mannequin and drape rendered off screen by one shared renderer
  (`renderLibraryThumbnail`), one at a time (`queueThumbnail`) so the main drape is not crowded; garments are draped in jersey
  on a standing body so edits never re-drape them. Double-click, Enter, or drag onto the 3D / 2D window (`LibraryDropZone`,
  dropped data checked with `libraryItemSchema`); each load is one undo step. Checked in the browser (en, mn): 7 garment
  drapes took about 5 min on this machine the first time (server caches them after); load by double-click, undo, drag silk.

## Phase B

- **B1 Transform pattern** (2026-12-15). Transform tool in the 2D window (A; Select lost its A): drag a piece to move it, its
  round handle to turn it (Shift snaps to 15°). A Transform panel for the selected piece takes numbers: move across / down (cm),
  turn (°), scale (%), flip left to right, put back. Move, turn and flip are 2D layout only (`usePieceLayout`,
  `pieceLayoutSchema`; never re-drape). Scale is `GarmentSpec.pieceScales` (0.5–2, part 1), so 3D is cut from it and the cap
  ease / seam checks measure the scaled piece. Layout is in `StudioSnapshot` (undo: "piece move") and the project file.
  Unit-tested (`tests/garment/pieceTransform.test.ts`, project-file round trip). Browser-checked (en, 1600 px): drag the sleeve,
  turn 30°, flip, three undos back to the start; scale 130% (sleeve 50.1 × 32.1 cm, cap ease warning, 3D re-sews); no console
  errors. Known gap: a scaled-up piece can overlap its neighbour on the sheet (the sheet does not re-space pieces), for A7 layouts.

- **B2 Edit segments, in progress** (2026-12-15; parts 1–2 browser-checked). Part 1 (1f3155a): `outlineSegments`, `segmentLength`, `segmentLengthMove`
  (the point move that makes an edge a typed length; a point on the fold stays on it), unit-tested
  (`tests/garment/segmentLength.test.ts`). Part 2 (7d284d3): under the edit tool every outline edge is a grab band
  (`SegmentHandles`/`SegmentHandle`, `useSegmentDrag`): drag moves both end points (fold points only along the fold), click
  picks it; `SegmentPanel` (top left) shows its length and takes a typed one. Browser-checked 2026-12-15 (en, 1600 px,
  Playwright on the running app): Edit tool shows 46 grab bands; picking Shoulder of FRONT opens the panel at 13 cm, typing 15
  makes it 15.0 cm (no "cannot be reached"); dragging Side seam 1 of FRONT moves both its ends (armhole and cap-ease warnings
  update); undo takes back the drag alone, a second undo the typed length (13 cm again); no console errors. Edge names: a piece
  with two edges of one kind numbers them ("Side seam 1", "Side seam 2"), UI only (`segmentName`, `tests/garment/segmentName.test.ts`).
  Sleeve and band edges are untagged in the draft, so they read "Edge n"; tagging them would rename their points (saved point moves,
  3D seam lookup), so it waits for C1 sewing.
  Part 3 (72872e7, 2026-12-15): `GarmentSpec.outlineEdits` (`src/types/outlineEdits.ts`, checked by `outlineEditsSchema`), applied after the
  point moves by `outlineEditedDraft`: points added on a drafted segment (`t` along it + an offset, so a re-draft keeps them) and
  parts bent (handles from the chord's thirds) or straightened. Added parts keep the edge tag and carry `continues`, so 3D still
  sews one edge (`taggedEdgeNames`, `pieceEdges`' positional names, `edgeEndIndex` for the cap length, pants rise and waistband:
  the smallest change in lane 2's `src/lib/garment`). Edited pieces carry `pointNames` / `partKeys`, so drafted points keep their
  names and saved point moves. UI: the picked edge shows two curve grips (`CurveHandles`), its panel Add point / Make curve /
  Make straight / Drafted shape / Delete start or end point; double-click an edge adds a point where clicked; double-click or
  Delete on an added point removes it; a dragged corner shows both edge lengths. Undo names it "curve edit". Drafted corners
  cannot be deleted (3D reads the draft's corners). Tests: `tests/garment/outlineEdits.test.ts` (outline unchanged by an added
  point, 3D edge names the same with points on sleeve cap and side, move and delete back to the draft, bend and straighten,
  schema). Browser-checked (en, 1600 px, Playwright): add on the front side seam (23 → 24 points), bend by a grip ("Make
  straight" then offered; the 3D re-sews, seam warning updates), real double-click on the back hem adds one, undo, delete back
  to 23, Edit menu "Undo curve edit", no console errors. Fixed on the way: the grips' guide lines took the second click of a
  double-click.

- **B3 Draw new pieces** (2a79d15, 2026-12-15). 2D toolbar (and 2D Pattern menu) Polygon (H), Rectangle (S), Ellipse. Polygon:
  click corners, Ctrl / Cmd + click curve points (Catmull-Rom handles, `drawnOutline`); click the first or last point or Enter
  closes, Backspace takes a point back, Esc drops it. Rectangle / ellipse: drag a box (size shown), or one click opens a size
  panel (cm). While a drawing tool is on, the sheet gains 80 cm of room right and below. The new piece (`free-<n>`, never
  reused, named "Piece n") goes into `GarmentSpec.freePieces` (`freePiecesSchema`: closed outlines, unique ids, ≤ 24) and is
  selected; with the select tool its panel sets name, cut as a pair, grain angle, allowance, and deletes it (with its point
  moves, curve edits, scale and sheet placement). Drawn pieces are pattern pieces (`freePatternPiece`, appended by
  `draftPattern` where drawn), so edit, transform, curves, yardage, marker and DXF take them; 3D cuts them from the edited
  outline (`designGarment`, one block in lane 2's file) and they fall in front of the body until sewn (C1). Undo names it
  "drawn piece". Piece ids on the sheet widened to `ClothPieceId` (layout, point moves, outline edits, scales, selection,
  marker types); per-piece fabric and the Property Editor still skip free pieces (they use the garment's fabric).
  Tests: `tests/garment/drawPieces.test.ts`. Browser-checked (en, 1600 px): rectangle dragged, ellipse by click and size,
  polygon with a curve point closed on its first point, rename to Collar, pair, delete, undo, Edit menu, 3D shows the
  unsewn pieces falling, no console errors. Fixed on the way: Piece details showed the tee's armhole for a drawn piece.

- **I3 Export mounted** (3e2d91e on lane 2's 5423377, 2026-12-15). File menu "Export DXF" and Render menu "Export DXF…"
  save `patternDxf` of the pattern as edited (hand edits, drawn pieces). Render menu "Export 3D garment (OBJ)" and the 3D
  window's Save menu "3D file (.obj)" save `.obj` + `.mtl` of the finished drape, each piece in the colour the view gives it
  (greyed while live cloth runs or before the drape, as GLB). Tests: `tests/export/garmentObjFiles.test.ts`. Not yet tried
  in a browser download (Chrome may ask once to allow two files).

- **B14 3D pen and flatten mounted** (6893b94 on lane 2's ee99be8, 1839ae0, 62a889f, 2026-12-15). 3D toolbar pen button
  (and 3D Garment menu "3D pen", "Flatten pen regions"; greyed while live cloth runs): clicks on the body (an invisible copy
  takes them, ahead of the cloth) are `SurfacePoint`s; Close line makes a loop, mirrored left / right when asked (a warning
  when the mirror misses the body by over 1 cm); ease −20 … 20 %; Flatten runs `cutRegion` → `flattenPatch` →
  `flatOutline` per loop and shows each piece over `FlatDistortionMap` with its size and a key; Add to pattern lays them
  right of the sheet as free pieces ("Flat n"), one undo step. Pen lines are session state (only the pieces are kept).
  Draws on the avatar only, not yet on a draped garment. Tests: `tests/garment/pen3d.test.ts`. Browser-checked: four
  points on the chest → two mirrored loops → two 15.6 × 15.4 cm pieces, all "true" on the map → Flat 1, Flat 2 on the sheet
  and falling in 3D; one undo removes both; no console errors. Fixed on the way: pieces added at once shared an id.

- **D3 Layer and collision thickness mounted** (17b6840 on lane 2's fb1ccf7, 2026-12-15). Property Editor section "Layer and
  collision" for the selected piece (drafted or drawn): Layer 0…9, additional thickness 0…5 mm; sent as
  `DrapeRequest.pieceContacts` and to the live cloth; undo names it "layer or collision thickness"; kept in autosave and the
  project file (`fabrics.pieceContacts`, optional, so version stays 2; bad values drop the contacts only). 3D Garment menu
  "Layer" steps the selected piece out one layer (9 wraps to 0). Tests: projectFile, savedFabrics, editHistory. Browser-checked:
  Front set to layer 2, 3 mm → the redrape request carries them; Edit menu names the undo; no console errors.

- **H1 Strain and stress maps mounted** (d7d5db3 on lane 2's d22504b, 2026-12-15). Fit map picker: Stretch, Strain, Fabric
  limit, Stress, Pressure, each with a banded key (title, unit, five bands, six edge values; `FIT_MAP_SCALES`); a click reads
  all five. Live cloth shows stretch only, as before. Tests: `tests/garment/fitMapKey.test.ts`. Browser-checked: strain and
  stress maps and keys on the tee, no console errors. **Open question (lane 2):** on a relaxed jersey tee the strain map is
  near the top band (≥ 10 %) over most of the front and sleeves; is that the cloth's real strain or does the scale need to be
  wider for knits?

- **I5 Marker window mounted** (ad50201 on lane 2's f0069a9, 2026-12-15). 2D Pattern menu "Marker / cutting layout…" opens
  a dialog: fabric width (cm), shrinkage along and across the grain (%), nap / one-way (on by default for velvet, corduroy,
  suede); the marker drawn to scale, length, efficiency, and the pieces too wide named. The rib-band rule is shared with
  the yardage estimate (`withoutRibBands`). Tests: `tests/marker`. Browser-checked: tee at 150 cm → 93 cm, 63.8 %.

- **D12 Outfits, part 1** (2ca77c4, 2026-12-15): state (`useOutfit`, up to three garments under the edited one, kept in
  browser storage), undo ("outfit"), project file (`outfit`, optional, version stays 2), `wornAsEdited` (take one up to edit:
  it swaps with the garment being edited), `outfitSchema` shared with the drape request. **Not done yet (next):** the
  Object Browser list etc.: done in part 2 below.

- **D12 Outfits, part 2** (419a174, 2026-12-15). Object Browser "Garments": the edited garment on top, those underneath
  outermost first with fabric, layer out / in, edit (swap, `wornAsEdited`, one undo step) and take off; add underneath
  (trousers, skirt, tee, dress in the wearer's size, ≤ 3). `useDrapedGarment` sends `outfit`, body from `outfitWearer`;
  `GarmentViewer` draws `DrapedGarment.outfit` in each garment's fabric (`outfitColour` by kind), frames the lowest one
  (`sceneWearer`); Simulate sews over `wornOfParts` once the server's outfit is there (auto live cloth off with an outfit).
  The old "Underneath" picker hides while an outfit is worn. Tests: `tests/garment/outfitStudio.test.ts`. Browser-checked:
  tee over denim trousers on a full body (124 s on a busy machine), swap to edit the trousers and undo, Edit menu "Undo
  outfit", no console errors. Not yet: a colour per outfit garment (by kind for now); live cloth over an outfit not yet
  looked at in the browser.

- **A5 Object Browser** (6f95c5a, 2026-12-15). Tabs Garments (D12's outfit), Fabrics (as before), Pieces, Colourways; Trims
  and Sewing greyed until G and C. Pieces: click selects in 2D and 3D; a drawn piece is renamed in place (drafted pieces
  keep the drafting's names); hide (`PieceFlags.hidden`: off the 2D sheet and the 3D view, still cut and simulated) and lock
  (`locked`: no edit, transform or turn handles). Flags: `usePieceFlags` (browser storage), snapshot + undo ("hide or lock a
  piece"), project file (`pieceFlags`, optional). Colourways: show, add a copy, delete. Tests:
  `tests/garment/objectBrowser.test.ts`. Browser-checked: sleeve hidden in 2D and 3D, Front locked (no handles), two undos
  restore, colourway added, no console errors. Not yet: hidden pieces also leave the SVG / PDF print (the print is the
  sheet as drawn); renaming drafted pieces.

- **A7 Layouts** (62b60ca, 2026-12-15). `useWorkspaceLayout` (replaces `useViewMode`): 3D / Pattern / Both, Library and
  Object Browser columns shown or folded (View menu), a divider between the 3D and 2D windows (`SplitHandle`: drag, arrow
  keys, double-click evens; 25–75 %), full-screen 3D (the browser's full screen of the 3D window), Reset layout; kept in
  browser storage (`uran.studio.layout.v1`). Browser-checked: drag 503 → 703 px, both panels folded 1116 px, kept after a
  reload, reset back to 503 px, no console errors. Full screen not checkable headless.

- **A9 Settings, part 1** (84d96db, 2026-12-15). Settings menu Units (cm / in), Grid, Snapping now work (were greyed):
  `useSettingsState` (browser storage, registers the commands) → `StudioSettingsContext` → `useStudioSettings`. Inches in the
  2D window: edge lengths while dragging a point, the picked edge's label and typed length (1/8 in steps), status bar unit.
  Grid: `SheetGrid` behind the pieces (1 cm, darker every 10 cm; with inches 1 in / 4 in). Snapping: dragged points move in
  0.5 cm steps. Browser-checked: "8.00 in · 7.48 in" while dragging, offset +7.5, +0.5, status bar "in", no console errors.
  Left: inches in every other label (status checks, Size tab, panels, point offset readout), simulation quality default.
- **A9 Settings, part 2: inches everywhere** (landing session for lane 1, 2026-12-15). Settings ▸ Units now also drives the status
  bar checks, the fit note, Piece details, the 3D panel's chest/length, the Size and Avatar sliders (shown, stepped by ½ in
  and typed in inches, handed back in cm), the marker window and its fabric-width field, the point offset readout, and the
  typed shape size, move X/Y and seam allowance. Everything is still stored in cm. Texts carry a `{unit}` placeholder
  (`pattern.units` cm/см, in/инч; `status.inches`); `lengthValue` gives the number. The canvas' printed dimension labels
  (`PatternPieceSvg`) stay in cm. Browser-checked en and mn, cm and in: "Sleeve cap ease +0.31 in", "Зах 13.28 инч",
  "Chest (in, 27.56–59.06) = 37.8", no console errors. Full phase run (body, pattern, garment, cloth, scorecard): 427/427.

- **A6 Property Editor follows the selection, part 1** (5d14844, 2026-12-15). `SelectionSection` at the top of the Property
  Editor: the garment (kind, fabric, chest, length) with nothing selected, the piece (cut, size, fabric used), or the edge picked
  with the edit tool (piece, name, length, straight/curved). The picked edge (`PickedSegment`, now in `types/outlineEdits.ts`)
  lives in `usePieceSelection` beside the piece. Browser-checked: nothing → T-shirt/Cotton jersey/96/70 cm; BACK → cut on fold,
  57.4 × 73.8 cm, 0.37 m²; Shoulder of BACK → 13.0 cm, straight; no console errors. Left: internal lines, seams, trims, avatar
  and joints get their rows when those items land (B, C, E, G); multi-select with A8.

- **A8 Selection and clipboard, part 1** (abae691, 2026-12-15). `usePieceSelection` keeps a list (`selectedPieces`; the last is
  `selectedPiece`, the one panels show); shift-click in 2D (`PatternPieceSvg` passes `shiftKey`; a drag's press selects alone,
  shift is left to the click) and in the Pieces list. `usePieceClipboard` registers select.all / select.none / piece.copy /
  paste / pasteMirror / duplicate / delete (2D Pattern menu); `useSelectionKeys` presses them (Ctrl/Cmd+A, C, V, Shift+V, D,
  Del/Backspace, Esc; a key the command can't use stays the browser's). A drafted piece copies as a drawn piece (`copiedShape`,
  plain segments; fold pieces copy the half, cut as a pair); `mirroredShape` mirrors and keeps the winding. Pastes are laid
  right of the sheet (4 cm gaps), one undo step, selected. Delete removes drawn, unlocked pieces only. Browser-checked: FRONT+BACK
  → Ctrl+D → 6 pieces → Del → 4 → undo → 6; Ctrl+A 6, Esc none; SLEEVE mirror paste; no console errors.
  Left: marquee and lasso, shift-click in 3D. Pasted pieces are unsewn in 3D (as every drawn piece) until C.

- **H3 Ease table** (landing session for lane 1, 2026-12-15). 3D Garment ▸ Ease table… (`garment.ease`, `EaseWindow` in
  `GarmentPanel`, `EaseTable`): body, garment, ease and ease % at bust, waist, hip, hem (on the hip), upper arm and neck, for
  tee, dress, skirt and trousers (each shows the levels it has). Garment girths from the draft blocks (`easeRows`; before
  points moved by hand), the body's from the avatar as built (`useAvatarMeasures`); a last column tapes the finished drape on
  the avatar with lane 2's `easeTable` (bust, waist, hip). Lengths follow Settings ▸ Units. Tests: `tests/garment/easeRows.test.ts`
  (a tee's bust ease is its fit's ease, each garment's levels). Browser-checked en (cm) and mn (in): regular tee bust +12.0 cm
  from the draft, +10.4 cm as draped; no console errors.

- **A8 part 2** (23e9233, 2026-12-15): box selection on the empty 2D sheet (`useMarquee`, `MarqueeLayer`; select and
  transform tools), Shift adds, a click on the empty sheet clears. Browser-checked: box over FRONT/BACK selects both, click
  clears, shift-box adds; no console errors. **Bug:** the Alt+drag lasso draws but selected nothing in the Playwright check
  (a loop round SLEEVE): check the centre-in-polygon test and whether Alt reaches the page. Left too: shift-click in 3D.

- **C1, studio side** (2026-12-16): the 2D window's Segment sewing (N) and Free sewing (M) tools (`useSewingTool`,
  `SewingLayer`, `SeamToolPanel`; `seamSideOfClicks`, `nearestOnOutline`, `spanPoints` in `src/lib/sewing/`). Segment: click
  an edge near the seam's start, then the other edge near its matching end. Free: two clicks on each piece, the shorter way
  round. Seams live in `spec.seams` (`useSeams`), so undo, autosave, the project file and the drape pick them up. In 2D, both
  sides of a seam are drawn in one colour with a dot at the start; "Unpick the last seam" is in the panel. Browser-checked:
  sewing a seam, saving it, undo; no page errors. Since then: click a seam to pick it (drawn thicker), then Flip or Unpick it
  in the panel (browser-checked). Still to do for C1: `OutlineAt` remapping when B2 adds or removes points. The tape (D10) and the ease table share `src/lib/fit` girths.

- **Lane 1b: Property Editor fields for J4, J3, D7 pressure, D2 Solidify** (eedf5d3, 2026-12-16, Claude 1b in `~/Desktop/my-studio-1b`).
  Fabric: "Friction, static / kinetic (μ)" (0.05 … 1.5; absent, the solver's 0.35) and "Buckling ratio" (0.05 … 1; 1, never
  buckles) under the physical properties (`FabricContactSection`, generic `PropertyRangeField`), written into `FabricTuning`
  through `useFabricTuning` (its key widened to `keyof FabricTuning`), so they travel in `tuning` (drape request, live cloth,
  saved fabrics, outfit). Piece: "Pressure (Pa)" 0 … 50 in Simulation properties (`pieceContacts.pressurePa`). D2: Solidify
  is no longer greyed; 3D Garment ▸ Freeze / Deactivate / Solidify run for the selected piece and tick its state
  (`usePieceStateCommands`). Avatar: "Friction on cloth (×)" 0.25 … 3 in the Avatar tab (`MannequinSettings.friction`; 1 is
  left out). Browser-checked (mn): friction 0.8 → `tuning.friction` in the drape request; pressure 12 Pa and Solidify on BACK →
  `pieceContacts.back`; drapes answer 200; the menu ticks Solidify, Freeze from the menu switches it, Cmd+Z goes back; avatar
  × 2 → `mannequin.friction`. Left from D2: Strengthen; from D7: steam (engine), glue UI (with D8 tacks).

- **Lane 1b: D5 elastic on an edge, studio side** (2026-12-16, Claude 1b). The selected piece's Simulation properties list its
  edges as the 3D garment names them (`usePieceEdgeNames`: the garment's own `designGarment` on the cached avatar from
  `fetchMannequin`, so the names are always the solver's: `sideLeft`, `armholeTopLeft`, `hem`, a drawn piece's `s1` …), read as
  words (`edgeLabel`: "Armhole, upper, left"). Tick an edge, then set "Drawn in to" (40 … 100 % of its length, starting at 80) and
  "Firmness" (5 … 100 %, starting at 50): `PieceContact.elastic` (`PieceElasticList`). `withPieceContact` now drops an empty
  elastic / tacks / glue list. Tests: `tests/studio/edgeLabel.test.ts`. Browser-checked (mn): FRONT lists 11 edges; Hem at 70 %
  is saved as `front.elastic` and the server drape answers 200. The gather is slight from the front, as lane 2 measured
  (54.9 → 48.6 cm across the front at 70 %).
- **Lane 1b: B10 size picker on `/dress`** (2026-12-16, built by a Claude 1b helper, reviewed and checked by 1b). "Standard size"
  above the measurements: `gradeDress`'s sizes 8, 12, 16, 20, 24 (D-44; 10–22 are left out, not interpolated). A size fills the
  form with its chart measurements in one undo step and the pattern redrafts. The picker reads the size back from the
  measurements, so a hand edit shows "Custom" and nothing new is saved (no schema change). The note under it repeats D-44's
  limit (wrist and skirt lengths stay at size 12's). A pattern piece's size label reads "Size 16 (Aldrich p.13)". Tests:
  `tests/dress/sizePicker.test.ts` (each size drafts as `gradeDress` does, a hand edit reads custom). Browser-checked (mn):
  size 16 → bust 88 → 96, waist 68 → 80; editing bust to 97 and applying → "Custom"; no console errors.

- **Lane 1b: D7 glue and D8 tacks, studio side** (2026-12-16, Claude 1b). Glue: "Glued to" in the piece's Simulation properties,
  a tick per other piece (`PieceGlueList`, `PieceContact.glue`, at most 8). Tacks: the Tack tool (3D toolbar paperclip and
  3D Garment ▸ Tack, `tool.tack`, ticked while on; `tackTool` store, `useTackTool`, `useTackCommand`). With it on, a click on
  the cloth is the tack's start. It also adds the piece to the selection, as Shift does, so the view isn't taken apart. A second
  click on any cloth is the other end. While a start is picked, the piece's panel also offers "To the avatar", "Pin here" (the
  start's place now, in the drape's frame) and "Cancel". The point is read from the click's texture position and the piece's flat
  shape (`tackPointOf`, cm in the piece's flat frame, as `pieceTacks` reads it). The piece's tacks are listed with a remove
  button (`PieceTackList`, `usePieceTacks`; at most 16). Tests: `tests/studio/tackTool.test.ts` (face-up and face-down cloth
  read back alike; a start then a piece, a pin, the avatar). Browser-checked (mn): neckband glued to FRONT saved; FRONT chest
  (1.1, 37) cm → SLEEVE (11.6, 7) cm saved, and the server drape pulls the chest across towards a sleeve; "Pin here" adds a
  pin, and the header's Undo takes it back; no console errors. Since then: each end names the cut clicked on a piece cut twice
  (`Tack.cut` / `to.cut`, the part `key`, engine2's dc53304), and the list says the side ("SLEEVE, right"). Browser-checked: a
  tack to the wearer's right sleeve pulls to that sleeve. Left: tack markers drawn in 3D.

- **Lane 1b: D1 simulation quality, studio side** (2026-12-16, Claude 1b). 3D Garment ▸ Simulation quality is a submenu:
  Fast (trying things), Normal, Fitting (final look), the one in use ticked (`qualityCommands`). It is a setting
  (`StudioSettings.quality`, kept with the others, default normal), so it is also the default for every new drape.
  `useStudioDrape` passes it to the server drape (`useDrapedGarment`: in the request, in `isAsked`, so a change re-drapes) and
  the live cloth (`useLiveCloth`: in its request; cloth carried between runs is keyed by quality, never mixed). Normal is left
  out of both requests, so every normal drape is asked and cached exactly as before. Shared: `StudioCommandId` drops
  `sim.quality` for `quality.fast` / `.normal` / `.fitting`, `StudioSubmenuKey` gains `quality`. Test: the Display submenu
  test now expects the two submenus in order. Browser-checked (mn): the submenu shows Normal ticked; Fast → the drape request
  carries `quality: "fast"`, the setting is saved, the fast drape (45 s on a loaded machine) shows normally; no console errors.

- **Lane 1b: D2 Hide in the menu** (2026-12-16, Claude 1b). 3D Garment ▸ Hide hides or shows the selected piece (the Object
  Browser's eye, `usePieceFlags`), ticked while hidden, greyed with nothing selected; in undo and storage as before.
  Browser-checked (mn): BACK selected → Hide → gone from the sheet and 3D, the item ticked. Strengthen comes next.

### Where lane 1 stopped (2026-12-15, end of day)
Done today: A5, A6 part 1, A7, A8 parts 1–2, A9 (part 2 by the landing session), B14, D3, D12, H1, I3, I5 mounted.
Next: the lasso bug and shift-click in 3D (A8), then B4–B13; C only after lane 2 answers request 2 in the master plan
("Talk to lane 2"). The landing session works H2 (fit reading, contact dots) in the fit map files.

## Open issues (anyone may pick these up; write findings here or in your own log)

- **Seamstress review, part 1** (landing session, 2026-12-16; numbers from the engine and the mn sewing steps; the paper pass in the
  browser is still to do, as the shared dev server was busy). Default size, chest 96.
  - *Trusted as it is:* tee seam pairs equal (mismatch 0.00); cap 42.18 on armhole 41.39 (+0.8, right for jersey); rib band
    85 % of the neckline (crew 33.7 / 39.7, V 47.1 / 55.4); skirt and trouser waistbands about 88 % of the top edge; skirt top
    (98) passes the hip (98); trousers' back inseam 1 cm short is intended and the steps say to ease it; steps go flat-first.
  - *Spoils it:* flared dress skirt (`draftDressSkirt.ts` line 55, `notches: []`) has no notches, so nothing marks where the side
    seams and centres meet the bodice waist. The same skirt's curved hem is turned 2.5 cm like a straight hem (`dressSteps.hem`):
    a circle hem that deep will not lie flat; a half-circle skirt should also hang a day before hemming (bias drops).
  - *Costs accuracy:* grainlines too short to lay against the selvedge: sleeve 7.5 cm (4.4 cm oversized), neckband 3.4 cm,
    dress-flared bodice 12.2 cm. Worth at least ~15 cm, or the piece's full length where it fits.
  - *Polish:* typo "Юбкаы" in `sewingText.ts` (mn) `dressSteps.gather` (should be "Юбкны"); trouser side seams differ 1.4 mm (96.03 /
    96.17); sleeve and band edges have no names (known, C1).

- H2 (not started in code; landing session's plan, 2026-12-15): add a sixth map "fit" to `FitMap` and `FitMapPicker`: each
  point loose (share 0), OK (0.5) or tight (1). Tight = near the fabric's lock-up (`fit.limit` ≥ about 0.6, fabric-aware, so
  jersey is not called tight as the H1 strain map suggests); OK = touching (`fit.pressure` > a small Pa) and not tight; loose =
  the rest. Set both thresholds from real numbers first: drape a slim/regular/oversized jersey tee with `drapeOn` and print the
  limit and pressure percentiles (was being run when usage ran out). Contact dots: points with pressure > 0 as small dots,
  a toggle in the fit map box. Stay in the fit map files; `fitMapShares` needs a branch for "fit" (`FIT_MAP_SCALES` is lane 2's).
- 2D lasso (Alt+drag, `useMarquee.ts`) draws its outline but selects nothing (lane 1, a lasso round SLEEVE): check the
  centre test or Alt being swallowed.

- ~~Live cloth: two dark dots through the tee's chest~~ fixed 2026-12-15: they were the female body's bust points, up to
  0.9 mm in front of the drawn cloth. The coarse cloth's flat triangles cut under the peak, and the body's 1 cm distance grid
  rounds the peak off by 2.4 mm, so the solver can't see it; lifting triangles harder did not hold against the tight jersey.
  Live cloth is now drawn 2 mm further out where it lies on the body (`standOffBody`, in `liveView`; the solver is
  unchanged, the server drape untouched). Check: `tests/garment/liveShowThrough.test.ts` (female and male, falling and
  at rest; fails without the fix).
- I3: browser-checked 2026-12-15 (Playwright, /studio, en): "Export DXF…" saves `uran-tee.dxf` (26 KB), which
  `readPatternDxf` reads back as front and back (fold lines), sleeve ×2 and neckband, each with cut and seam lines,
  grain and notches; "Export 3D garment (OBJ)" saves `T-shirt.obj` (14 628 vertices, 28 213 faces) and `T-shirt.mtl`,
  whose four materials match the `usemtl` lines. The pattern downloads (DXF, SVG) are now named after the garment
  like its 3D files, picture and video (`T-shirt.dxf`, rechecked in the browser). Left: the
  OBJ is two downloads in a row, which a normal Chrome may stop with its "download multiple files" prompt the first time.
- H1: strain map reads ≥ 10 % over most of a relaxed jersey tee (see above).
- Lane 1 commits now end with a `Co-Authored-By: Claude …` line (owner's instruction, 2026-12-15), replacing the earlier
  "never mention Claude" rule.

## Next (this session's line, owner's order 2026-12-15: what changes the screen first)

1. B2 edit segments / curves, B3 draw new pieces. 3. A7 layouts.
4. Then A5, A6, A8, A9, B4 onwards.

## Parallel work

A second session now runs lane 2 (engine): see "Two sessions at once: lanes" in `clo-master-plan.md` and its own log,
`clo-progress-engine.md`. This session is lane 1 (studio); skip lane 2's items (P1, P2, F1, F8, F6, L drafting, B14 engine, I3, I5, H1, D3, D12, J).

## Talk to lane 2 (lane 1 writes here; lane 2 answers in `clo-progress-engine.md` under "For lane 1")

Owner, 2026-12-15: the two sessions agree between themselves who does what first. Read this after every pull.

**Lane 1 is doing now, in this order:** B1 transform pattern → B2 edit segments / curves → B3 draw new pieces → A7 layouts.

**Owner, 2026-12-15, to both lanes (please read, Claude 2):** to speed things up the owner allows:
1. **Subagents for independent items**, each in its own git worktree; the lane's session reviews each result, runs the checks
   and commits it itself, one feature per commit. Lane 1 does this now for the mounts of your I3 (DXF / OBJ in the File menu),
   I5 (marker window), H1 (strain / stress in the fit map picker) and D3 (layer and collision thickness in the Property Editor).
   You may do the same for independent engine items (e.g. J steps vs. L garments).
2. **A third session** for the L1–L9 garment drafting alone (`src/lib/pattern/<garment>/`), started by the owner in another
   clone with its own prompt, fully in parallel. Until it exists, L stays yours.
3. **Lighter checks on small items**: touched tests per commit, the full set per phase (lane 1) or per item (lane 2) as
   before; one combined browser check for several small mounts.
4. **A quieter machine**: earlier timeouts came at load ~230; the owner will close heavy programs.

**Shared types changed by lane 1 (B3, 2026-12-15):** `FreePiece.name?` (your type, one optional field); `PieceDraft.id`,
`PieceLayout`, `PointMoves`, `OutlineEdits`, `pieceScales` and `MarkerPlacement.pieceId` / `Marker.unplaced` / `MarkerCopy.pieceId`
now take `ClothPieceId`; `clothPieceIdSchema`. `draftPattern` appends free pieces, so `pattern.pieces` can hold `free-<n>`: guard
`Record<PieceId, …>` lookups with `isFreePieceId`. `designGarment` cuts free pieces from the edited outline.

**Shared types changed by lane 1 (B2, 2026-12-15):** `GarmentSpec.outlineEdits?` (`OutlineEdits` in `src/types/outlineEdits.ts`);
`OutlineSegment.continues?` (a drafted segment split by an added point: the next segment is the same edge); `PieceDraft.pointNames?`
/ `partKeys?`. In your `src/lib/garment`: `taggedEdgeNames` skips `continues` segments, `pieceEdges`' `drawnEdges` advances its
positional name only after a segment that does not continue, `pantsDesign` and `waistbandOf` find their edge end with
`edgeEndIndex`. Anything new that reads an outline by position should use `edgeEndIndex` too.

**Lane 1 will touch, smallest change, so you know:**
- B1: `src/lib/pattern/editedPattern.ts` and `draftPattern.ts` (a per-piece scale, `GarmentSpec.pieceScales`, applied with the
  point moves); `keyOf` gets `pieceScales`. Move / rotate / flip are 2D layout only (own state, not in the spec, never re-drape).
- Shared type change: `GarmentSpec.pieceScales?: Partial<Record<PieceId, number>>` (0.5–2, 1 = as drafted).

**Lane 1 asks lane 2 (please answer which you take, and when):**
1. B3 needs **free pieces** (drawn by the user, not drafted) to be cut, arranged and simulated like drafted ones. I will add
   `GarmentSpec.freePieces` (outline in cm, an id like `free-1`) and draw/edit them in 2D. Can lane 2 make `layOutGarment` /
   `cutGarment` / `arrangePieces` take them (placed in front of the body until sewing exists), or shall lane 1 do the smallest
   version in your files? Until one of us does, drawn pieces stay 2D only and say so.
2. C1 sewing (lane 1, later) will need a seam list the solver reads (`GarmentSpec.seams`: piece + edge span to piece + span).
   Tell me if you would rather own the solver side of it.
3. Tell me here before you change `GarmentSpec`, `DrapeRequest` or `MannequinSettings`, as you already do in your log.


## G3 topstitch (Claude 4, own clone `my-studio-g3`, 2026-12-16)

- **Landed e575493.** Topstitch tool in 2D (toolbar, Sewing ▸ Topstitch): whole edge or start to end; 1–3 rows, distance from the
  edge, gap, stitch length, thread thickness and colour; rows drawn on the draped cloth (render only, through each part's texture
  layout: `src/lib/trims/drapedTopstitch.ts`). Own state (`useTopstitches`, `uran.studio.topstitch.v1`), undo, project file
  (optional `topstitches`). Tests: `tests/trims` (7). Full set 88 files / 502 tests green; browser-checked; no shots (no drape change).
- **Open:** bands (neckband, waistband, armhole band) show their topstitch in 2D only: their cloth is laid out folded in a frame of
  its own. Next: map that frame; one-click topstitch on a seam (both sides); internal lines after B4.
