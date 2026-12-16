# CLO 2D tools: behaviour notes

From CLO's help centre, read 2026-12-16 (some pages as stored copies). Videos were not viewable. "Not stated" means the page is silent, not that CLO lacks the feature.

## Dart inside a piece
Open: 2D toolbar > Dart, or 2D Pattern > Create > Dart. https://support.clo3d.com/hc/en-us/articles/115012226127-Dart
- **Drag** inside a piece: a live preview follows, release to finish.
- **Single click** inside a piece: opens *Create Dart*.

| Group | Fields |
|---|---|
| Size | Width Left, Width Right, Height Up, Height Down, all from the dart centre |
| Position > Outline | Left, Right, Up, Down margins from dart to piece outline |
| Position > Center | The same four, measured from the dart centre |

So this is a four-sided (diamond) dart with independent half-widths and half-heights.

## Dart on the outline (segment dart)
https://support.clo3d.com/hc/en-us/articles/115012381608-Segment-Darts
1. Edit Pattern tool > right-click a **point** on the outline > *Add Dart*.
2. Fields: **Total Width**, **Dart Arm Width** (described as the half width), **Length** (depth).
3. To edit: select all the outline segments forming the dart (they turn yellow) > right-click > *Edit Dart* > change > OK.

The legs run from the outline to an apex set by Length. A separate arm width suggests unequal legs are allowed (Inferred).
**Edge truing on the cut: not stated.** Use the book rule in `docs/drafting/skirt.md`.
Related tools listed but not read: Rotate Dart, Add Dart with Fullness, Pleats, Walk Pattern.

## Symmetric editing
| Command | Result | Where |
|---|---|---|
| **Unfold** | Half becomes one full piece, no centre seam. Internal shapes unfold too. From 7.2, several centre lines at once | Edit Pattern > right-click the fold segment |
| **Unfold Symmetric Editing (with Sewing)** | Unfolds and keeps both sides linked | Edit Pattern > right-click the fold line |
| **Half Symmetric Pattern (with Sewing)** | Links the halves of a full piece, only if they already match exactly | Transform Pattern > right-click the piece > Apply Linked Editing |
| **Symmetric Pattern (with Sewing)** | Mirrored, linked copy as a second piece | Transform Pattern > right-click > Clone with Linked Editing, or Apply Linked Editing on two pieces |
| **Remove Linked Editing** | Breaks the link. Can be removed for internal lines only | Right-click the piece |

On screen: linked pieces are highlighted **blue**. Edits and, in the "with Sewing" forms, sewing apply to both sides.
Behaviours worth copying:
- An internal line cannot be edited on one side while symmetry is on (CLO staff answer).
- Sewing one side sews the other. Users have complained when a sleeve attached to both sides, so offer a per-seam override.

Sources: [Unfold](https://support.clo3d.com/hc/en-us/articles/115000337267), [Symmetry Pattern](https://support.clo3d.com/hc/en-us/articles/115012377688), [Linked editing](https://support.clo3d.com/hc/articles/115000354528), [half symmetry, staff answer](https://support.clo3d.com/hc/zh-cn/community/posts/13417618753561-Issue-simulating-sewing-in-Clo), [one-side limit](https://support.clo3d.com/hc/pt-br/community/posts/16379922916889-Is-there-some-way-to-edit-just-one-side-internal-lines-in-a-symmetrical-pattern). CLO's own "Unfold Symmetric Editing" page blocks automated reading. That row comes from the [sister product's page](https://support.marvelousdesigner.com/hc/en-us/articles/47358430239513) and CLO forum answers.

## Cut, and Cut & Sew
https://support.clo3d.com/hc/en-us/articles/115012380648-Cut-Sew
1. Transform Pattern, Edit Pattern or Trace tool.
2. Right-click an **internal line** > *Cut* or *Cut & Sew*. With Trace, a baseline works too.
3. The piece splits along the line. *Cut & Sew* also creates sewing between the two new edges.

No dialog or options are described. Also available in 3D with Edit 3D Pen.

## Slash & Spread
https://support.clo3d.com/hc/en-us/articles/115012381368-Slash-and-Spread
1. 2D Pattern > Edit > Slash & Spread.
2. Click the outline for the start. **That point is the pivot.** Click the outline again to finish the slash line. An existing internal line or baseline can serve instead.
3. Hover a half (light blue), click it (yellow).
4. Move the mouse: live preview, opening or closing. Click to place.
5. Or right-click while moving: *Spread* window with **Distance** and **Angle**.

Spreading without rotation is not described, and a user question asking for it has no answer on the page. A parallel spread would be an easy advantage for uran.

## Notch
https://support.clo3d.com/hc/en-us/articles/115015735467-Notch
- **Create:** hover an outline or internal line, a red point follows, click. The new notch is selected (yellow).
- **Create by numbers:** right-click the segment. Options: *Split into Two Lines* (ratio or length; Line 1 is the shorter side), *Split by Length* (segment length, count, Reverse Direction), *Uniform Split* (count).
- **Move:** drag along the line. Right-click during the drag for a *Moving Distance* box.
- **Delete:** Delete key or right-click menu.
- **Seam allowance:** the notch shows on both the outline and the allowance. At a corner, the manual admits it lands on one side or the other at random. Let the user choose instead.
- **Display:** User Setting > 2D > Notch: *Length Fixed to Screen* (no length field) or *Actual Length* (Notch Length appears in the Property Editor).
- Type, width and angle options: not stated on this page. CLO has a separate "Edit Notch Properties" page I did not read.

## M:N sewing
Read 2026-12-16 in a browser; the help pages refuse automated reading.

**Keys:**
- **Enter ends a side; Shift is not used.** M:N is its own tool, under Segment Sewing (or Free Sewing): hold the toolbar button to
  open its menu, or Sewing ▶ M:N Segment Sewing / M:N Free Sewing.
- Steps: click the M edges, press **Enter**, click the N edges, press **Enter** again to make the seam.
- **Delete** cancels the latest click. **Esc** cancels the whole seam being made.
- **Shift is CLO's 1:N tool**, a different gesture inside the plain Segment Sewing tool:
  1. click the single edge;
  2. **hold Shift** (the sewing lines turn neon);
  3. hover over and click the N edges;
  4. **release Shift** to finish.

**Free sewing:** M:N Free Sewing works the same way, but each span is a start click and an end click on an outline. Enter after
the M spans, then Enter after the N spans.

**Direction of each edge:**
- Plain Segment Sewing: after the first click, move the mouse over the second edge so the two **directional notches** are
  parallel, then click.
- Crossed notches give a twisted seam: one piece is reversed before it is sewn.
- The M:N pages say nothing about direction. They point to the same tool, so the same hover rule presumably applies to each
  edge (Inferred).
- Reverse later: Edit Sewing ▶ right-click ▶ Reverse Sewing (Ctrl+B, from search results, not read on the page).

**A half-made side on screen:**
- A hint next to the cursor says which side (M or N) is being made.
- In 1:N the lines show **neon** while Shift is held, and an edge that cannot be sewn turns **red** and is refused.
- No dashed-line or count display is described.

**Lengths that differ:**
- **M:N:** "N Sewing Line length will be divided in proportion to M Sewing Lines". Each M edge gets a share of N in proportion
  to its length, which is what `sewUserSeams` already does.
- **1:N:** if the total of the N edges differs from the single edge, **the single edge is divided equally** by the number of
  N edges, not by their lengths. Uran's proportional split is the better default; keep it, and note the difference.
- There is no gather setting on these tools. A longer side simply bunches. CLO's realistic gathers come from **Shirring** on a
  line (Property Editor: Interval, Height). Check Sewing Length is a separate tool.

**Undo a pairing:** Edit Sewing tool ▶ right-click the line ▶ *Unlink M:N Sewing*. The lines become ordinary seams that can be
edited one by one.

**For L1a's plan (Shift + click to add, click or Enter to end):** CLO uses Enter, and keeps Shift for the 1:N gesture. Suggestion:
- make **Enter end a side**, as CLO does;
- let **Shift + click add an edge** while Shift is held (CLO's 1:N feel), finishing that side when Shift is released;
- keep **Delete = undo the last click** and **Esc = drop the seam**.
That way both CLO habits work.

Sources: [M:N Segment Sewing](https://support.clo3d.com/hc/en-us/articles/115012380868-M-N-Segment-Sewing),
[M:N Free Sewing](https://support.clo3d.com/hc/en-us/articles/115012380848-M-N-Free-Sewing),
[1:N Segment Sewing](https://support.clo3d.com/hc/en-us/articles/115000531068--2D-Tool-1-N-Segment-Sewing),
[Segment Sewing](https://support.clo3d.com/hc/en-us/articles/115000498767--2D-Tool-Segment-Sewing),
[Shirring](https://support.clo3d.com/hc/en-us/articles/360025440553-Shirring-ver5-1-0).

## Seam types
From [Edit Sewing](https://support.clo3d.com/hc/en-us/articles/115002324608-Edit-Sewing): Edit Sewing tool (B) ▶ click a
seam ▶ Property Editor.

| Property | What it does |
|---|---|
| **Sewing Line Type: Custom Angle** | Sets **Fold Angle** and **Fold Strength**. |
| Fold Angle | 0–360°. **180° = flat.** Towards 0° the cloth folds to the front of the pattern, towards 360° to the back. |
| Fold Strength | How firmly the seam holds that angle. The page's example: set 0 where a jacket meets its lining, or the sewn edge puffs up. |
| **Sewing Line Type: Turned** | "Sew two layers of pattern flatly": an ordinary seam pressed with both layers together. Angle and strength are not editable. **The `'` key switches** a selected seam between the types. |
| Tension: Ease / Stretch, Strength, Ratio | Pulls the seam in, based on its shorter or longer side, for garments that look stretched more than the real one. |
| Reverse Direction | Swaps the fixed and the moving side. |
| Sublayer | Order for pieces folded on themselves (seam allowances, pleats), so the simulation stays stable. Also says which face meets the fixed side. |
| Topstitch / Puckering | Per seam. A seam's settings can be saved and applied to other seams. |
| 3D Seamline | Direction of the seam allowance, plus a normal map's intensity and thickness for the look. |

- CLO has **no "Flat" seam type** in this list. "Flat Seam" appears in Style3D's help, not CLO's.
- Uran's `SeamKind` maps as follows:
  - `turned` = Turned;
  - `fold` = Custom Angle, with `fold.angle` measured from flat rather than CLO's 180°;
  - `flat` has no CLO match, so keep it, or call it Custom Angle 180° with strength 0.
- Per a user forum report, newer CLO versions show Turned as an on/off tick box rather than a menu.
