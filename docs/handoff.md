# Handoff — next session (written 2026-12-02)

Read this first, then `CLAUDE.md`, `docs/roadmap.md`, `docs/research/clo3d.md`. Nothing is committed yet; commit only
when the owner asks. Current state: lint, typecheck, 71 tests and `npm run build` all pass.

## Priority 1 — full UI/UX overhaul: DONE 2026-12-02 (kept for the record)

Built: `.uran` graphite theme + Inter; shared shell in `src/components/workspace/`; `/dress` rebuilt as a pro
workspace (`DressWorkspace`, hooks in `dress/_features/use*.ts`); `/studio` on the same menu bar + status bar;
home restyled with a studios section. Open follow-ups: undo/redo (M2), measure/notch tools (M5), 3D window (M2b).

Original brief:

The owner's words: "I'm not seeing any major difference other than colour and fonts. Change the whole UI/UX into
something way better, with font and style like CLO3D. An enormous, substantial improvement."

The last pass (the "atelier" theme: paper, oxblood accent, Cormorant serif) was judged **cosmetic only**. Now
rebuild the *structure and interaction*: a professional garment-CAD workspace modelled on CLO's interaction patterns
(see `docs/research/clo3d.md` §1–4). **Borrow patterns, never CLO's name, logo, icons, screenshots or exact look**:
use lucide icons and our own labels.

### Target shell (dress studio `/dress` first, then the tee studio `/studio`, then home)
```
┌ Menu bar: Uran · Project  Edit  View  Export ······ mode switch [Design|Pattern|Block|3D|Layout] · МН/EN ┐
├ Tool strip: select · pan · zoom-fit · measure · (Pro tools greyed until M5) ········ undo/redo (disabled) ┤
├────────────┬───────────────────────────────┬──────────────────────────────┬─────────────────────────┤
│ LIBRARY /  │ 3D / FLAT window              │ 2D PATTERN window            │ OBJECT BROWSER          │
│ DESIGN     │ ▌vertical toggle bar          │ ▌vertical toggle bar         │ pieces: swatch·eye·name │
│ collapsible│ (dress: flat sketch now,      │ (layers: colour, cut, seam,  │─────────────────────────│
│ groups:    │  3D fit preview at M2b)       │  grain, labels, guides, pts) │ PROPERTY EDITOR         │
│ templates, │                               │ pan/zoom, rulers, cm grid    │ selected piece/edge:    │
│ fit, skirt,│                               │                              │ lengths, seam pair,     │
│ sleeve, …  │ status: view · camera         │ status: zoom % · scale · mm  │ allowance, cut qty      │
│            │                               │                              │ VALIDATION (✓ / ⚠ / ✗)  │
├────────────┴───────────────────────────────┴──────────────────────────────┴─────────────────────────┤
│ Status bar: 18/18 checks · 1 warning · 4 pieces · units cm · fabric 150 cm                          │
└──────────────────────────────────────────────────────────────────────────────────────────────────────┘
```
- **Look:** full-viewport app (`h-screen`, no page scroll, panels scroll inside), **dark neutral graphite by
  default** (CLO-like: about #1d1e21 app, #26272b panels, #2f3035 inputs, 1px #3a3b40 dividers), a light theme
  as an option. Keep one accent token (choose a new one; don't copy CLO's colours exactly). Dense: 28–32 px rows,
  12–13 px text, 11 px uppercase panel headers, small icon buttons with tooltips that show the shortcut.
- **Font:** a compact UI sans with Cyrillic + cyrillic-ext (Mongolian Ө Ү), e.g. **Inter** via `next/font`,
  `tabular-nums` for every number. Drop the Cormorant serif from the app UI (home may keep a display face if it
  still fits). Update the `font-display` / `font-sans` notes in `CLAUDE.md`.
- **Interactions to build:** shared selection (click a piece in the canvas, the object browser or 3D and it selects
  everywhere; the inspector shows it); hovering an edge highlights its partner seam (SPEC §4.6) with the length
  difference; canvas pan (drag or space-drag), wheel zoom, fit button, zoom % in the status bar; layer toggles with
  keys 1–7; resizable and collapsible side panels; right-click context menu on a piece (show/hide, focus, seam
  pairs); per-piece visibility eye; status bar counts.
- **Architecture:** design choices stay in URL params (server render). Selection, zoom, layers and panel sizes are
  client state in hooks under `dress/_features/` (no JSX there). Pattern SVG stays server-rendered and is passed as
  children into client shells; piece/edge hit areas need `data-piece-id` / `data-edge-id` attributes. The tee studio
  already has client state (`studio/_features/`); reuse its 3D canvas inside the same shell.
- **Team rules still apply:** 150 lines per file, one export per file, `_components` vs `_features`, every string in
  `src/lib/i18n/{mn,en}/`, colours only as tokens in `src/app/globals.css` (`.atelier` / `.atelier.dark`; rename
  if the theme name no longer fits and update `CLAUDE.md`).
- **Check it:** screenshot `/`, `/studio`, `/dress?view=pattern`, `/dress?view=block`, light and dark, mn and en.
  Show the owner a before/after. Then run lint, typecheck, `npm test` and build.
- **3D in the dress studio:** SPEC §4.9 / M2b added 2026-12-02 (display-only fit preview, built after M2). The
  shell needs the 3D window slot now; show the flat sketch there until M2b. Ask the owner before pulling M2b forward.

## Priority 2 — M1 continues: set-in sleeve (ALD p.24, `docs/drafting/sleeve.md`)

Not started in code. The plan from reading the doc:
- **Point mapping (log as D-18):** the sleeve doc's bodice points → our blocks: 5A = front pitch (close 31,
  easy 19), 6 = front shoulder point, 8 = back shoulder point, 4 = back pitch (close 16, easy 14), 10 = underarm on
  the side seam. Armholes are drawn one cubic per point: back via `[pitch, guide]` → back upper curve (8→4) =
  armhole segment 0; front via `[guide, pitch]` → front upper curve (5A→6) = the last segment.
- **Reading to log as D-19 (confirm numerically first):** 1 = top of the centre line (7 sits on it), 1→2 = crown
  height (bicep line), back balance level through 3 (half the crown). The doc's "1→5 = (1→3)/2" read literally puts
  the front balance level at ¼ of the crown, where 5→11 (curve 5A→10 − 0.3) is too short to reach the bicep line.
  The reachable reading is ¾ of the crown (halfway between 3 and 2). Check both with the ALD size 12 profile and
  record the numbers. Points are placed with `pointOnLevel` (front +x, back −x).
- Head curve 12→9→7→5→11 through the hollow/raise guides (perpendicular offsets at chord midpoints; front raise at
  ⅓ from 7), horizontal at 7 and at both underarms, marked `VERIFY(ALD p.24)`. Long sleeve: wrist 14→13 lowered
  1.0, 13→15 hollowed 1.0. Hem levels: short = midway bicep↔elbow (shaped in 1.5 per underarm seam), elbow = bicep
  + (bodice waist − side scye), three_quarter = midway elbow↔wrist, long = sleeveLength. Cap and puff come later.
- Schema `sleeve`: add `short | elbow | three_quarter | long` (SPEC §6.1 names). With a sleeve: no p.28 sleeveless
  step and classic waist shaping (`waistShapingAmounts(fit, false, …)`). Piece id `sleeve`, cutQty 2, not on fold,
  head edge kind `armhole` (1.0 cm), underarm `seam`, hem 2.5 cm (adaptations.md §5).
- Validation: seam pair `sleeve.underarm_front ↔ sleeve.underarm_back` (0 ± 1 mm); a new check `sleeve_cap_ease`:
  head − (back + front armhole) within [10, 35] mm (`TODO(pattern-maker)` calibrate). Put the range in
  `src/lib/constants.ts`.
- Files (one export each): `modules/sleeve/armholeSpans.ts`, `sleeveFrame.ts`, `sleeveHead.ts`,
  `sleeveHemLevel.ts`, `draftSleeve.ts`, `validate/checkSleeveEase.ts`. Wire into `assembleDress`; add the sleeve
  to the first row in `layoutPieces`; i18n for options, piece name, edges and check name; sleeves in the flat sketch.
- Tests: golden ALD size-12 values, ease within range, underarm seams equal, full matrix plus fast-check.
