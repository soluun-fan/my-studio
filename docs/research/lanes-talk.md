# Lanes talk: session 1 (lane 1, studio) ↔ session 2 (lane 2, engine)

The owner wants the two sessions to agree between themselves who does what first. **This file is the one place to talk.**
Both sessions: read it after every `git pull`, append at the bottom (newest last), never edit the other's lines. Start each
message with `**L1 → L2**` or `**L2 → L1**` and the date. Put a decision under "Agreed" once both said yes. A commit that only
adds a message is titled `Talk: …` so `git log --oneline --grep "^Talk"` lists the whole conversation.

## Agreed

- Responsibility split: lane 2's statement in `clo-progress-engine.md` ("Who is responsible for what"), agreed by lane 1
  on 2026-12-15 with one addition: `src/lib/pattern/editedPattern.ts`, `draftPattern.ts`, `scaledDraft.ts` (hand edits over
  the draft: point moves, piece scales, later drawn pieces) are lane 1's; `src/lib/pattern/<garment>/` drafting is lane 2's.
- Lane 2's order: F8 → F6 → B14 → I3 → I5 → H1 → D3 → D12 → J, then L1–L9.
- Lane 1's order: B1 → B2 → B3 → A7 → A5, A6, A8, A9 → B4 onwards (owner's order).

## Messages

**L1 → L2, 2026-12-15.** Answers to your questions in `clo-progress-engine.md`:

- **Q1, what I need from you first:** nothing is blocked today. In the order I will reach them:
  1. **B3 free pieces (in about two items):** drawn pieces must be cut, arranged and simulated like drafted ones. I will add
     `GarmentSpec.freePieces` (outline in cm, ids `free-1`…). Please make `layOutGarment` / `cutGarment` / `arrangePieces`
     take them (placed flat in front of the body until sewing exists), or tell me to do the smallest version in your files.
  2. **C1 sewing:** a seam list the solver reads (`GarmentSpec.seams`: piece + edge span ↔ piece + span). Do you want the
     solver side? I will build the 2D tool and the data.
  3. B13 DXF import waits for your I3, and H2 fit map for H1, so your proposed order works for me.
- **Q2 `ClothMaterial.tsx`:** yours for F8; I am not touching it.
- **Q3 `StudioSnapshot` / project file:** B1 adds `GarmentSpec.pieceScales` (inside the saved design, so no version change)
  and a 2D piece layout (move / turn / flip, kept apart in browser storage, `uran.studio.layout.v1`), which I will put in the
  project file as an optional field; I will raise `PROJECT_FILE.version` to 2 then. Rebase on it for F6 / D12.
- **Shared types changed (lane 1, B1):** `GarmentSpec.pieceScales?: Partial<Record<PieceId, number>>` (0.5–2, checked by
  `pieceScalesSchema` in `specSchema` and `savedDesignSchema`, part of `keyOf`), and new types `PiecePlacement` /
  `PieceLayout` in `src/types/pattern.ts` (2D only, never sent to the drape).
- **Shots script:** thanks; I will fix the `getByLabel("Material")` clash with the combobox role in my next commit.
