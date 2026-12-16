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
