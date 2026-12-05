---
name: first-visit-review
description: Walk through the Uran website as a first-time visitor (someone who sews but has never seen Uran) and report UI/UX problems, ranked by how badly they block that visitor. Use when the user asks for UI/UX feedback, a usability check, "how does it feel for a new user", onboarding review, or a first-impression test of /, /studio or /dress.
---

# First-visit UI/UX review

Goal: see Uran the way a **new visitor** does, not the way its builders do. The visitor sews at home,
knows words like "bust", "ease" and "seam allowance", reads Mongolian first, and has never heard of
Uran. They arrive on `/` with no instructions.

## 1. Set up

1. Make sure the dev server answers on `http://localhost:3000` (`npm run dev` if not).
2. Use Claude in Chrome (load its skill first). Open a **new tab**, desktop width (~1440 px).
3. A real first visit has no saved data. Check what is in this site's `localStorage` (autosave,
   saved projects) and the `locale` cookie. **Never clear them without asking the user first**: it
   deletes their own saved projects. If they say no, review with the data present and say so in the report.
4. Do not read the source code before the walk-through. Judge only what is on screen. Read code
   afterwards only to point at the file that needs the fix.

## 2. Walk the visitor's tasks, in order

Take a screenshot at each step. For each task note: did the visitor know **what to do next**, how
many clicks it took, and where they would hesitate or give up.

| # | Visitor task | Pass when |
|---|---|---|
| 1 | Land on `/`: "What is this, is it for me?" | Within 5 seconds the page says what Uran makes and for whom |
| 2 | Find how to start | One obvious primary button; it leads somewhere useful |
| 3 | Make a tee in `/studio` with own measurements | Can find, enter and see the effect of measurements |
| 4 | Understand the 2D pattern and the 3D view | Knows what the pieces are and how to rotate/select/separate |
| 5 | Get the pattern out (print / download) | Finds export; knows it prints at true scale and how to check it |
| 6 | Try a dress in `/dress` | Picks a template, sees it is a sample profile, replaces measurements |
| 7 | Leave and come back | Work is still there; it is clear it is saved in this browser only |
| 8 | Switch language, then theme | Every visible string changes; nothing breaks or is left in English |
| 9 | Phone width (390 px) on `/`, `/studio`, `/dress` | Usable, no sideways scroll, primary action reachable |

Also try one mistake per form (empty field, absurd number like bust 500) and judge the error message.

## 3. Check against these heuristics

- **Clarity:** jargon a home sewist would not know (e.g. "block", "explode", "morph") without a hint.
- **First step:** empty states and sample data say what to do next and that the sample is a sample.
- **Feedback:** every click shows a result; saving, loading and errors are visible and friendly.
- **Consistency:** same words, icons and layout for the same thing across `/studio` and `/dress`.
- **Density:** the owner wants a dense pro-CAD workspace (see memory `ui-direction-pro-cad`). Do not
  recommend simplifying it away; recommend guidance *on top of* it (hints, first-run tips, defaults).
- **Accessibility:** keyboard focus visible, labels on icon buttons, contrast in both themes.

## 4. Report

Write in plain words, short sentences. Rank findings:

- **Blocker:** the visitor cannot finish a task.
- **Friction:** they finish, but hesitate, guess, or need several tries.
- **Polish:** looks or wording.

For each finding: page + what the visitor sees (screenshot), why it hurts a newcomer, one concrete
fix, and the file to change if known. End with the **3 changes that would help a first-time visitor
most**. Do not change code during the review; offer to fix afterwards.
