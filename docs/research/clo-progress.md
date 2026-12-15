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

## Next (this session's line, owner's order 2026-12-15: what changes the screen first)

1. B1 transform, B2 edit segments / curves, B3 draw new pieces. 3. A7 layouts.
4. Then A5, A6, A8, A9, B4 onwards.

## Parallel work

A second session now runs lane 2 (engine): see "Two sessions at once: lanes" in `clo-master-plan.md` and its own log,
`clo-progress-engine.md`. This session is lane 1 (studio); skip lane 2's items (P1, P2, F1, F8, F6, L drafting, B14 engine, I3, I5, H1, D3, D12, J).
