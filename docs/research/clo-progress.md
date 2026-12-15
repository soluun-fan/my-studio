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
  user's figure). Unit-tested (save, open round trip; broken, foreign and newer files). **Browser check still to do**, so it
  is not ticked yet.

## Next (this session's line: Phase A, in order)

1. Browser-check A2 (save, open, recent, a broken file, undo after open); tick it.
2. A3 menu bar. Started, not committed: a command store (windows register commands, the menu bar and single-key shortcuts
   run them, unregistered commands greyed out), a catalogue of every menu (2D Pattern, 3D Garment, Avatar, Materials, Sewing,
   Render, Animation, Settings, Help) with CLO's shortcuts, labels in both languages, then a shortcut sheet (?).
3. A4 Library window, A5 Object Browser, A6 Property Editor per selection, A7 layouts, A8 selection, A9 settings.

## Parallel work for a second session (no overlap with Phase A)

**F1 fabric library**: add knits (jersey variants, rib, fleece, scuba) and wovens (chiffon, georgette, wool suiting, canvas,
corduroy, leather-like) to `FABRIC_PRESETS`, each with physical data from a cited source, each draping visibly differently
(a drape test per fabric in `tests/drape/fabricBehaviour.test.ts`; never weaken `scorecard.test.ts`). Then **F6** custom
fabrics from test results. Stay in `src/lib/cloth/`, fabric texture code, fabric names in the i18n files and their tests.
Do not touch `StudioHeader.tsx`, `StudioWorkspace.tsx`, the history/project files (`editPartOf`, `useStudioHistory`,
`project*`) or the menu work; pull and rebase before each push.
