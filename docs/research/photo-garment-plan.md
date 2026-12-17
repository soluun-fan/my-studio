# Plan: clothes from a photo, and the CLO video finish (2026-12-17)

For: Claude PA (Track P, the photo), Claude 2's terminals (Track V, the video) and the owner (decisions in §6). Manager: this session.
Read with: `START-HERE.md`, `docs/photo-to-3d.md` (photo spec v1), `docs/research/k1-photo-draft.md` (why "spec, not
geometry"), `docs/research/clo-master-plan.md` ("The owner's CLO video"), the end of `docs/research/lanes-talk.md`.

## 1. Where we are

**Photo to 3D works end to end, but only picks the nearest of four garments.** Measured 2026-12-17 on this Mac (Chrome, newest
code, no cloud key, so local Ollama read the photos):

| Photo | Read as | Reading | 3D |
|---|---|---|---|
| cream tee on a form (`public/home/tee-form.jpg`) | tee, oversized, crew, long sleeve, jersey, plain: right | 34–100 s | right, after a 25–86 s drape |
| orange off-shoulder ruffle crop top (`hero-ruffle.jpg`) | "dress", slim, off-shoulder, jersey: wrong kind | 65 s | a dress |
| green deel with belt (owner's screenshot) | "dress", poplin, 140 cm: no sleeves, no deel collar, no side opening, belt only listed | — | sleeveless dress; "neck hole 33.7 cm < head 57 cm" |

Why: the reader may only choose from `teePhotoReadingSchema` (garment `tee | dress | skirt | pants | other`), and the studio
drafts only `GarmentKind = tee | dress | skirt | pants` (`src/types/pattern.ts`). The studio dress is a sleeveless knit dress
(`draftDressPattern.ts`). Anything else becomes the nearest kind. This rule stays: **the AI returns choices, never geometry**
(CLAUDE.md; NGL-Prompter in the K1 note shows rules-from-a-vocabulary beats trained geometry models on everyday photos).

Already built, so reuse:
- `a8cd0f0` (also on `photo-to-main` for the owner's PR): Claude reader through `@anthropic-ai/sdk`, structured output,
  low effort, 40 s limit; default Claude Haiku 5.5, `ANTHROPIC_VISION_MODEL` picks another. Order: Claude → Gemini → Groq → Ollama.
- Deel: drafting engine `src/lib/deel/` (D-43, no page); its 3D on branch `deel-3d` (96bc33d, engine, parked: satin on a woman
  still crosses itself); a teammate's `feature/deel-pattern-generator` (photo try-on, `readDeelStyle`, `deelStyleOf`, 26 clashes).
- Parts that exist somewhere: `draftSleeve` (tee), `draftOffShoulderBodice`, sash (`sashRing`), ruffle strip and gathers
  (`?construction=ruffle`, C2 gathers in 3D `b218e96`), buttons (G1 engine), zipper (G2 engine), deel collar (`deelCollar`).

**The video (10 steps): 1 and 9 work, 2/3/5/6/7/10 partly, 4 and 8 not started.** Landed since: B7 engine `61d9061`/`db70794`,
C2 gathers `b218e96`, B7 end to end `46b2253`, B9 engine `6697fbf`/`9b70ec8`, D1 per piece `650bde1`. Claude 2's terminals are
back on it; nothing of theirs is unpushed except T3's `videoSteps23` (waits for B9).

## 2. Rules for this plan

- Don't touch the landing page (`src/app/(main)/(home)/`) or the studio shell the Landing session is redesigning
  (`StudioWorkspace`, `StudioSidebar`, `StudioHeader`, `PropertyEditor` and the panels they mount). Build new component files
  that take props; ask in lanes-talk for the one-line mount, or leave it under "For the redesign to mount".
- `src/lib/ai/`, `/api/analyse-tee-photo` and the photo schema: the manager's until P0 is done; then Claude PA's.
- Everything else as START-HERE: 1 file = 1 job, ≤150 lines, mn + en strings, touched tests + drape fingerprint per commit through
  `scripts/heavy.sh`, full suite per batch before main, never weaken the scorecard, Soluun author + co-author line, never
  force-push, never push to main (the owner merges PRs), status in lanes-talk after each landing.

## 3. Track P: from a photo to the garment in it

**P0 (manager, now): fast and honest.**
1. Owner: `ANTHROPIC_API_KEY` on **the owner's Render service** (the public site; the teammate's Vercel project and Clerk app
   are separate, their own call) and in `my-studio/.env.local`. Without a cloud key Render has no reader at all (no Ollama there).
2. Land the prompt fix (local branch `photo-fix`): any collarless top, blouse or crop top is a "tee"; nothing that ends above the
   hips is a "dress".
3. Eval (`npm run eval:render`, `npm run eval:photos`) on Ollama, Haiku 5.5 and Sonnet 5.5: seconds, kind, fabric, length.
   Gates D-36: kind ≥ 90 %, length error ≤ 6 cm, sleeve ≤ 4 cm. Pick the model on the numbers; report cost per 1,000 photos.
4. While the drape runs, the 3D window must show something (today it shows the bare form for 25+ s): report to the redesign;
   P0 only measures it.
Done when: a photo reads in under 10 s on Render, the two wrong examples above read as tee / (P1) deel.

**P1: the deel from a photo (Claude PA, first big item).** The product's own garment, and the engine exists.
1. Land `deel-3d` behind its own flag once a deel on the form drapes without crossings (fix the satin case or limit deel 3D to
   the cloths that pass; fingerprint unchanged for every other garment).
2. Schema: `garment: "deel"`, plus deel fields the engine takes (`deelInputSchema`: length, collar, sleeve end, opening side,
   belt). Reuse `readDeelStyle` / `deelStyleOf` from the teammate's branch by copying the files, not by merging the branch.
3. `readingToSpec` → a spec with `deel`; the studio opens it with the sash when a belt is seen.
4. Tests: reading → spec (unit), deel drape check in `tests/drape`, eval photos with a deel label (owner supplies 5–10).
Done when: the green deel photo opens a long-sleeved deel with its collar, side opening and sash, draped in 3D.

**P2: more options the engines can draft (one per commit, each with a reader value, a spec field, a test and an eval case).**
In this order, as the deel and the photos ask for them:
1. Sleeves on the studio dress (reuse `draftSleeve`, fitted to the dress armhole; the neck-hole warning stays).
2. An opening when the neck is smaller than the head: a centre-back zip (G2) or button placket (G1), chosen automatically.
3. Belt / sash on any garment (`sashRing`); cuffs; ruffles at the neck or hem (the ruffle strip + C2 gathers).
4. Flared and gathered skirts on long garments; a stand collar (from `deelCollar`).
Each moves a word out of `UNDRAFTED_DETAILS` into the schema.

**P3: more than one garment per photo** (K1 note): the reading becomes a list (top + skirt or trousers); the studio drafts each
from the same body and layers them (outfits D12).

**P4: a garment from parts (after Track V).** The reader returns a base block plus parts (sleeve, collar, opening, skirt, belt,
ruffle) placed by name; the studio builds it from free pieces and seams (B3, B7, C1), places them with arrangement points (C6)
and folds (D4); the user finishes it with the video's tools. Still choices, never geometry. A trained model (ChatGarment) stays
parked unless P2–P4 miss garments a seamstress expects.

## 4. Track V: the CLO video's remaining steps (Claude PA first, from 2026-12-17: Claude 2 stopped; the handover table is in lanes-talk)

Who has what is in lanes-talk (T1 C6, T2 B9 studio then C3, T3 drawn-piece blockers and step 8, engine D1 field, D4, D2).
Engine half first, studio half as new files (mounts per §2):
1. ~~B7 studio~~ (done, `46b2253`); `videoSteps23` test on `clo-workflow` (T3).
2. T3's blockers: drawn pieces at contact layer 1 by default; a garment of drawn pieces only.
3. B9 studio side: Cut / Cut & Sew on a cut line (engine done, `6697fbf`).
4. C6 arrangement points (1e's `spec.arrangement` proposal, agreed); C3 seam pairs → threads in 3D.
5. D4 fold angle / strength / Turned / variable, from `feat/seam-fold-controls` (its neckband scorecard check waits for the
   owner); D2 Strengthen in the menu; D1 particle distance per piece.
6. Step 8 belt through loops (drape test first); D9 move / rotate / reset in 3D.
7. G1 buttons mounted (`aa5b8cf`), E1 leg posing, F2 texture upload; F4 graphics (Claude 4) and I1 render (1d) if still unclaimed.
8. `tests/e2e/cloVideo.spec.ts`, every step `test.fixme` until it passes. Done = ten steps green.

## 5. Order and rough timing

| When | Who | What |
|---|---|---|
| now | owner | key on Render + `.env.local`; merge the `photo-to-main` PR |
| now | manager | P0 (prompt fix, eval, model pick) |
| day 1–4 | Claude PA | Track V (handover table in lanes-talk: C6, B9 studio, C3, blockers, D4, D2, belt, e2e) |
| day 5–6 | Claude PA | ready-made trims (zipper, ties); P1 deel from a photo |
| day 6–8 | Claude PA | P2 options 1–2 |
| after the video passes | Claude PA | P2 rest, P3, then P4 |

## 6. Owner decisions

1. Reader model after the eval: Haiku 5.5 (≈ $1 / 1,000 photos) or Sonnet 5.5 (≈ $20 / 1,000).
2. 5–10 deel photos with their real lengths for the eval (kept out of git, D-35).
3. Deel in 3D before every cloth passes the crossing check, or only for the cloths that pass?
4. The neckband scorecard check from `feat/seam-fold-controls`: add it?
