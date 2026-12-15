# Start here: continue the CLO studio

How to hand this work to a new AI coding session (Claude Code in a terminal):

1. `cd` into this repo and run `claude`.
2. Paste the whole prompt below and press Enter. Shift+Tab switches to auto-accept edits for a long run.
3. To resume later: run `claude` in this folder again and say "continue the plan".

The plan itself is `docs/research/clo-master-plan.md`; progress is logged in `docs/research/clo-progress.md`.

## The prompt

```text
You are continuing work on my private repo soluun-fan/my-studio, on the branch `clo-workflow` only. You have no memory of earlier sessions; everything you need is in this prompt and in the repo.

GOAL: make /studio a near-complete, fully working web version of CLO3D: the same windows, tools, workflow, shortcuts and cloth behaviour, under our own name, icons and wording (never CLO's branding). Usage doesn't matter: do it properly and completely, not quickly.

SETUP
git fetch origin && git checkout clo-workflow && git pull && npm install && npm run dev
App: http://localhost:3000/studio

READ FIRST, IN THIS ORDER
1. CLAUDE.md and .claude/rules/*.md: team rules, enforced by lint and hooks:
   - one exported runtime thing per file;
   - at most 150 lines per file;
   - no `any`;
   - no barrel index.ts;
   - UI in src/app/(main)/studio/_components, logic in _features;
   - every UI string in BOTH src/lib/i18n/en and src/lib/i18n/mn (Mongolian is the default).
2. docs/research/clo-master-plan.md: THE PLAN. It covers:
   - every CLO feature in phases 0 and A–J;
   - "How every item is done";
   - "Stop and ask";
   - the section "The owner's CLO video", the end-to-end test the finished studio must pass.
3. docs/research/clo-progress.md: the log of what has landed and what's next. Create it if missing; update it after every item.
4. As each item needs them:
   - docs/research/clo3d-gap.md;
   - reports/CLO3D cloth garment and avatar engine.md;
   - docs/handoff-3d.md.

THEN
Build the plan top to bottom, starting with Phase 0. Phase 0 finishes WIP commit 2d92c5d, "fabric look in the Property Editor". What's left:
- run the full tests;
- browser check: denim in the fabric close-up; the relief and scale sliders change the cloth but not the drape;
- make sure no shared texture is mutated and the clones are disposed;
- commit it as "Fabric look in the Property Editor".

Every item must fully work: real geometry and simulation, saved, undoable once undo exists, in both languages. No mock-ups and no buttons that do nothing; anything not yet working stays greyed out. Don't stop between items. Stop and ask me only for what the plan's "Stop and ask" section lists.

CHECKS
- Before each commit:
  - npm run typecheck
  - npm run lint
  - the tests for the area you touched
- End of each phase, the full set (5–7 min; last full run 325/325):
  npx vitest run tests/body tests/pattern tests/garment tests/cloth tests/drape/scorecard.test.ts
- Check every feature in the browser as a CLO user would. Afterwards, clear localStorage keys uran.studio.*.
- Physics changes (Phase J) also need:
  - npm run shots before and after (with the app running);
  - every image looked at;
  - a report of what got better AND what got worse.

RULES THAT NEVER BEND
- Commits are authored as Soluun <298562413+soluun-fan@users.noreply.github.com>. Check git config user.name and user.email first.
- Never mention Claude in commits. No Co-Authored-By lines.
- One feature per commit. Push after each to origin clo-workflow, and tick the item in the plan with its commit hash.
- Never touch main. Never push to any other repository, especially amarsaikhanamka87-dotcom/uran. No pull requests unless I ask.
- Never read or print .env* files.
- Never weaken tests/drape/scorecard.test.ts.
- Ignore the known flaky test tests/garment/layers.test.ts "no cloth passes through cloth…".
- Leave the stray one-line package-lock.json change out of commits.

TIME-SAVERS
- Any new field that changes the garment must also go into keyOf in src/app/(main)/studio/_features/getDrapedGarment.ts. Otherwise the server returns a cached, unchanged drape.
- The server drape and the browser's live cloth share layOutGarment → draftPattern, sewingSteps and prepareFall. Change both sides together.
- Store pattern edits as data over the draft, as spec.pointMoves does, so re-drafting from measurements keeps them.
- These files are near 150 lines; split them rather than grow them:
  - GarmentViewer.tsx, GarmentPanel.tsx, StudioWorkspace.tsx;
  - src/lib/constants.ts;
  - src/lib/i18n/{en,mn}/studioText.ts.
- Where strings go:
  - tool strings: toolbarText.ts;
  - Property Editor strings: propertiesText.ts;
  - posing strings: posingText.ts;
  - otherwise, a new text file per area.
- The React compiler lint forbids mutating a ref passed as a prop. For OrbitControls use useThree((s) => s.get)().controls, as useClothHand and JointHandles do.
- 3D handles that must win over the cloth set userData.isJointHandle (see handlesFirst.ts).
- In Mongolian strings, don't add case endings to interpolated piece names (they are uppercase labels like "УРД").
- The live cloth is coarse: small spots where the body pokes through at the bust are known. Judge the cloth by the server drape.
- Saved shapes in localStorage: bump the key's version (…v1 → …v2) when a saved shape changes.

REPORT
After each phase, tell me in plain words:
- what changed;
- what you checked (test counts, what you saw in the browser);
- anything that got worse;
- what's next.
```
