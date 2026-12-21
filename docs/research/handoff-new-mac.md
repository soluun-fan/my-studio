# Handoff: moving production to the bigger Mac (2026-12-21)

Written by the Photo to 3D session (Terminal 1) when the owner moved the work to a more powerful Mac. Everything below is on
GitHub (`soluun-fan/my-studio`); nothing needs this old Mac except the two folders under "Copy by hand".

## 1. Set up the new Mac

```bash
git clone https://github.com/soluun-fan/my-studio.git && cd my-studio
git checkout clo-workflow
npm install
npx playwright install chromium          # shots, e2e and the photo eval drive a browser
```

- **Keys:** copy `.env.local` from the old Mac by hand (AirDrop or a password manager), never through git or chat. The key names
  are in `.env.example`. Without `ANTHROPIC_API_KEY` (or Gemini / Groq / Ollama) the photo reader does not answer.
- **Signed-out local look:** with Clerk's key set, /studio asks for sign-in. For local checks run
  `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY= npm run dev` (that one server only; nothing changes in files).
- **Checks:** `npm run typecheck`, `npm run lint`, `npm run build`, `npm test`. Heavy jobs (full suite, `npm run shots`, the
  drape fingerprint, eval renders) go through `scripts/heavy.sh <command>`: one at a time, **first come, first served** since
  2133e01. On a much bigger Mac it may be safe to allow two at once; measure a drape's time alone and with two before changing it.
- **Photo reads in development:** 500 an hour per visitor (27e5bc5); production stays 20 an hour; the daily cap holds.

## 2. Copy by hand (not in git)

| What | Old Mac path | Why |
| --- | --- | --- |
| `.env.local` | `~/my-studio/.env.local` | keys |
| Eval renders (13 MB, 55 PNG + JSON, gitignored) | `~/my-studio/.claude/worktrees/agent-af73ea54f80a4d307/evals/renders/` → `evals/renders/` | 55 × ~80 s to render again (faster on the new Mac; `npm run eval:render` resumes and keeps cases already rendered) |
| Claude's memory for this project | `~/.claude/projects/-Users-oyundarimunkhsaikhan-my-studio/memory/` | the sessions' notes (manager role, lane rules, decisions); put it in the new Mac's matching project folder (named after the repo's path there) |

## 3. Branches with work in progress (all pushed)

| Branch | Who | State | Next |
| --- | --- | --- | --- |
| `clo-workflow` | everyone | the tip; all landed work | |
| `p2-2-backzip-handoff` (also `p2-2-backzip-wip`, older) | Terminal C | P2.2: centre-back zip when a woven neck is smaller than the head; built, its fingerprint was running | fingerprint identical → rebase → land |
| `deel-p1` | Terminal C | P1 deel from a photo: kind, reader fields, 2D, 3D for jersey/poplin/linen/denim/wool (silk 44 and satin 123 crossings), tests | `tests/drape/deelDrape` + fingerprint → land |
| `hood-wip` | Terminal 2 | the hood (D-58): Style ▸ Collar ▸ Hood, reader, draft and drape tests | fingerprint (non-hood identical) → land |
| `p21-dress-sleeves-handoff` (newest; `-wip` is an earlier snapshot) | Terminal 1's agent (stopped at the usage limit) | P2.1 sleeves on the dress (D-57): draft, 3D, Style panel, steps, reader, `tests/garment/dressSleeves.test.ts` | drape check + fingerprint → land |
| `e0-eval`, `e0-eval-handoff` | Terminal 1's agent (stopped) | E0 done: baseline and after-run are on clo-workflow (4ec2569) | nothing |
| `j1-help-handoff`, `photo-fix-handoff` | old clones | stale (808 / 348 commits behind); kept only in case | nothing unless the owner asks |

Terminal D (raglan, bishop, cuffs, pairwise test) and Terminal 5 (3D health check) had everything pushed. Terminal D's next:
the long poplin / cuffed sleeve crossings on the full body, then the seamstress-review fixes. Terminal 5: the full suite +
`npm run shots` on the tip, report regressions.

## 4. Where photo → 3D → 2D stands (measured)

E0 baseline (old code, 37 Natural-look renders): kind 92 %, print 92 %, skirt 75 %, neckline 41 %, fabric 35 %, fit 32 %, length
MAE 7.6 cm (tee 2.9, dress 3.9, skirt 11.8, trousers 15.4), sleeve 1.4 cm, ~15 s a photo. Landed since (all on clo-workflow):

| Change | Commit | Measured |
| --- | --- | --- |
| Photo review card: chips, fabric by feel, drag hem / sleeve on the photo | 3fe77c3, 523b77f | browser en + mn |
| Clothes mask (MediaPipe multiclass, Apache-2.0) for hem and sleeve | 5f175a5 | by eye on renders |
| Fit from the garment's width (tees, dresses) | 0302430 | 2/2 renders; after-run pending |
| Kind check from pixels + prompt (long tee ≠ dress) | 8605c9d | kind 54/55 renders |
| Skirt / trouser length from the waistband's top | a6b63ed | skirts 11.8 → 1.8 cm, trousers 15.4 → 4.3 cm |
| Eval scores a tee's neckline against the crew it was drawn with | 1fc04c5 | |

**E0 after-run, done (4ec2569, all 55 renders on the tip):** kind 98 → 100 %, fit 55 → 76 %, neckline 41 → 77 %, print 98 %,
fabric 32 → 28 %; length MAE skirts 11.8 → 1.8 cm, trousers 15.4 → 4.2, tees 4.1, dresses 3.3; sleeve 4.7 cm. `eval:gate`
fails on fabric alone (2 of 55 photos, no change touched it): owner decides whether to re-run for noise.
**First jobs on the new Mac:** land the four branches in 3 (each needs its drape check); then fit for skirts and trousers.

Known gaps: fit for skirts and trousers (no width check yet); dress boat / scoop necklines look like crew in 3D (ALD
defaults, `OPEN_NECK`, pattern maker to decide); one pair of trousers reads its hem at the knee; fabric stays a guess
(the review card's swatches are the fix); garments beyond tee / dress / skirt / trousers / (soon) deel and hood open as the
nearest kind.

## 5. Owner decisions still open

1. Boat and scoop necklines wider / deeper than the ALD defaults so they read in 3D and photos?
2. Deel in 3D only for the five cloths that pass (as built), or wait for silk and satin?
3. Raglan + cuffs on short sleeves: kept and listed as known crossings (as now), or hidden?
4. Photo plan §5: hosted readers and a privacy notice; who takes real photos (the eval is renders only: real photos next).
5. GitHub Actions for drape checks per branch (offload the heavy queue), if the new Mac is not enough.

## 6. How the sessions work (unchanged)

Read `CLAUDE.md`, `START-HERE.md`, then the end of `docs/research/lanes-talk.md`. Post "takes" and "landed" there; code reaches
clo-workflow only green on the rebased tip; red work on `-wip` branches; heavy jobs only via `scripts/heavy.sh`; commit as
Soluun with no Co-Authored-By lines; never read `.env*`.
