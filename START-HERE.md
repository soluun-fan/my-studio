# Start here: continue the CLO studio

Two sessions work at the same time on branch `clo-workflow`, each in its own lane (see "Two sessions at once: lanes" in
`docs/research/clo-master-plan.md`):

| Lane | Who | Builds | Progress log |
|---|---|---|---|
| 1, Studio | session 1 | the windows and tools the user clicks (A3 → B → C → D → E → L pickers → F2–F5, F7 → G → H2–H3 → I1, I2, I4 → P3, P4) | `docs/research/clo-progress.md` |
| 2, Engine | session 2 | logic, data and simulation (P1 → P2 → F1 → F8 → F6 → L garments → B14 engine → I3 → I5 → H1 → D3 → D12 → J) | `docs/research/clo-progress-engine.md` |

How to start a session: use a separate clone per session, `cd` into it, run `claude`, paste that lane's prompt below.
Shift+Tab switches to auto-accept edits for a long run. To resume later: run `claude` in the same clone and say
"continue lane 1" (or "continue lane 2"). The owner merges `clo-workflow` into `main`; sessions never touch `main`.

## Shared by both lanes (each prompt says to read this)

- Commits authored as Soluun <298562413+soluun-fan@users.noreply.github.com> (set `git config user.name` / `user.email` in
  the clone). Never mention Claude in commits; no Co-Authored-By lines. One feature per commit; tick the item in the plan
  with its commit hash.
- Push only to `origin clo-workflow`; `git pull --rebase origin clo-workflow` before every commit and push; if a push is
  refused, pull --rebase, re-run the touched tests, push again. Never force-push. Never touch `main` or any other repository
  (especially amarsaikhanamka87-dotcom/uran). No pull requests unless the owner asks. Never revert the other lane's work.
- Team rules (CLAUDE.md, `.claude/rules/`): one exported runtime thing per file, at most 150 lines, no `any`, no barrel files,
  every UI string in both `src/lib/i18n/en` and `src/lib/i18n/mn` (Mongolian is the default).
- Never read or print `.env*` files (key names go in `.env.example` only). Never weaken `tests/drape/scorecard.test.ts`.
  Ignore the known flaky `tests/garment/layers.test.ts` "no cloth passes through cloth…".
- Checks: before each commit `npm run typecheck`, `npm run lint`, the touched tests; after each item (lane 2) or each phase
  (lane 1) the full set: `npx vitest run tests/body tests/pattern tests/garment tests/cloth tests/drape/scorecard.test.ts`
  (5–7 min; timeouts on an overloaded machine are not failures: re-run them). Check every feature in the browser as a CLO
  user would; clear localStorage `uran.studio.*` afterwards. Physics also needs `npm run shots` before and after, unless
  `tests/drape/fingerprint.test.ts` shows every drape bit-identical before and after (owner, 2026-12-16). Run the full set,
  shots and the fingerprint through `scripts/heavy.sh <command>` so only one heavy job runs on this machine at a time.
- Time-savers: a field that changes the garment goes into `keyOf` (`src/app/(main)/studio/_features/getDrapedGarment.ts`)
  and the live cloth (shared `layOutGarment`, `sewingSteps`, `prepareFall`). New state the user edits goes into
  `StudioSnapshot`, its restore in `useStudioHistory`, and `projectFileSchema` / `projectFileOf` / `snapshotOfProject`
  (raise `PROJECT_FILE.version` if the file's shape changes), so it can be undone and saved. Files near 150 lines
  (`GarmentViewer`, `GarmentPanel`, `StudioWorkspace`, `constants.ts`, `studioText.ts`): split, don't grow. For
  OrbitControls use `useThree((s) => s.get)().controls`. 3D handles that must win over cloth set `userData.isJointHandle`.
  Mongolian: no case endings on interpolated piece names. Live cloth is coarse; judge cloth by the server drape.
- Stop and ask the owner only for what the plan's "Stop and ask" section lists. Report in plain words after each item or
  phase: what changed, what was checked, what got worse, what is next.

## Prompt for session 1 (lane 1, Studio)

```text
You are session 1 on my private repo soluun-fan/my-studio, branch clo-workflow only, LANE 1 (STUDIO). A second session works lane 2 (engine) on the same branch at the same time. You have no memory of earlier sessions.

GOAL: a near-complete, fully working web CLO3D in /studio, under our own name, icons and wording (never CLO's branding). Usage doesn't matter: do it properly and completely. Every item fully works (real geometry and simulation, undoable, saved, both languages); nothing that is not built yet is clickable (grey it out).

SETUP: your own clone. git fetch origin && git checkout clo-workflow && git pull && npm install && npm run dev (http://localhost:3000/studio)

READ FIRST, IN ORDER:
1. START-HERE.md, section "Shared by both lanes": the rules, checks and time-savers. Follow them strictly.
2. CLAUDE.md and .claude/rules/*.md.
3. docs/research/clo-master-plan.md: "How every item is done", "Two sessions at once: lanes", "The owner's CLO video" (the end-to-end test the finished studio must pass).
4. docs/research/clo-progress.md (your log: update it after every item) and docs/research/clo-progress-engine.md (lane 2's log: read it, don't edit it; mount what it lists under "For lane 1 to mount" when you reach that window, and follow "Shared types changed").

THEN: first browser-check A2 (save, open, recent, a broken file, undo after open) and tick it. Then build lane 1 in order: A3 menu bar → A4–A9 → B1–B13 → C → D (all but D3, D12) → E (with E7) → L pickers (as lane 2 lands each garment) → F2–F5, F7 → G → H2–H3 → I1, I2, I4 → P3, P4 → the video end-to-end test as a Playwright script. Skip lane 2's items: P1, P2, F1, F8, F6, the L drafting engines, the B14 engine, I3, I5, H1, D3, D12, J. Don't stop between items.

Stay out of lane 2's files (src/lib/cloth, src/lib/drape, src/lib/ai, src/lib/flatten, src/app/api, export code, fabric data) except for the smallest change your item needs, noted in your log.
```

## Prompt for session 2 (lane 2, Engine)

```text
You are session 2 on my private repo soluun-fan/my-studio, branch clo-workflow only, LANE 2 (ENGINE): logic, data and simulation. Session 1 works lane 1 (studio UI) on the same branch at the same time. You have no memory of earlier sessions.

GOAL: a near-complete, fully working web CLO3D in /studio, under our own name, icons and wording (never CLO's branding). Usage doesn't matter: do it properly and completely. Every item fully works and has tests.

SETUP: your own clone, never a folder session 1 uses. git clone https://github.com/soluun-fan/my-studio && cd my-studio && git checkout clo-workflow && npm install && npm run dev (on the same computer as session 1: npm run dev -- -p 3001)

READ FIRST, IN ORDER:
1. START-HERE.md, section "Shared by both lanes": the rules, checks and time-savers. Follow them strictly.
2. CLAUDE.md and .claude/rules/*.md.
3. docs/research/clo-master-plan.md: "How every item is done", "Two sessions at once: lanes", and each of your items.
4. docs/research/clo-progress-engine.md: your log. Update it after every item, including "For lane 1 to mount" (new components for lane 1 to place) and "Shared types changed" (GarmentSpec, DrapeRequest, MannequinSettings, StudioSnapshot, the project file). Read docs/research/clo-progress.md (lane 1's log) but don't edit it.
5. As needed: docs/research/clo3d-gap.md, reports/CLO3D cloth garment and avatar engine.md, docs/handoff-3d.md, docs/research/reference/ (code to port for P1 and P2).

THEN: build lane 2 in order, without stopping between items: P1 free photo reader (Claude → Gemini → Groq → Ollama; check each provider's current free limits and model ids on its own pricing page first) → P2 photo colours → F1 fabric library (cited physical data, a drape test per fabric) → F8 see-through, pile and quilted looks → F6 custom fabrics → L1–L9 garment and parts drafting (only from methods written in docs/drafting/; a garment without its source is skipped and listed under "Sources needed" in your log) → B14 flatten engine (src/lib/flatten) → I3 DXF and OBJ export → I5 marker / nesting → H1 strain and stress maps (computation; keep clothTightness as it is) → D3 layers and collision thickness → D12 outfits → J1–J5 physics (scorecard green, npm run shots before and after, report better AND worse).

Lane 1 owns StudioHeader, StudioWorkspace, GarmentPanel, GarmentViewer, PropertyEditor, menus, history and project files, Library, Object Browser, 2D canvas and toolbars, layouts. Don't edit them except for the smallest mount line or snapshot/project-file field your item needs, noted in your log. Build UI for your items as NEW component files with props and list them under "For lane 1 to mount".
```
