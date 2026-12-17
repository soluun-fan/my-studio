# CLO steps from the owner's video, not yet specced (2026-12-17)

For 1a (B7), Claude 2 (D4, Turned seams) and 1b/1e (D4 Property Editor, C6). Read in a browser from CLO's help centre; automated
reading is refused. One CLO page needed a sign-in, so its sister product's manual (same engine) was used for that row instead.
Turned seams and seam types are in `clo-2d-tools.md` ("Seam types").

## Symmetric pattern with sewing (B7)
| Command | Steps and result | Source |
|---|---|---|
| **Clone Pattern with Linked Editing – Symmetry Pattern (With Sewing)** | Transform Pattern or Edit Pattern ▶ right-click the piece ▶ this item. The mirrored copy **follows the cursor**; click in the 2D window to drop it. Both pieces are **highlighted blue**. From then on, any edit to one, **its seams included**, is made on the other in mirror. | [CLO 115012226067](https://support.clo3d.com/hc/en-us/articles/115012226067) |
| **Unfold Symmetric Editing (with Sewing)** | Edit Pattern ▶ select the piece's outline ▶ right-click **the line** to unfold about (the centre line) ▶ this item. The half becomes a full piece, mirrored about that line, and the two halves stay linked. Newer versions let the centre line itself be edited. | [MD manual](https://www.marvelousdesigner.com/manuals/articles/47358430239513) (CLO's page needs a sign-in) |
| **Remove Linked Editing** | Transform Pattern ▶ right-click the piece ▶ this item. Each side is edited on its own again. It can also be removed for internal lines only, keeping the outline linked. | same; `clo-2d-tools.md` |

What B7 needs from this:
- The link is a **property of the pair** (or of the halves), shown in blue.
- One edit applies to both sides, mirrored: points, curves, internal lines, fold settings (see below), and **seams**. Sewing
  one side sews the mirror edge on the other.
- Symmetry can only be applied when both sides already match exactly (forum answer; also in `clo-2d-tools.md`).
- Mirrored placing follows the cursor, like Uran's paste.

## Fold along an internal line, uniform or variable (D4)
| Property (Property Editor ▶ Fold, internal line picked with Transform or Edit Pattern) | Values |
|---|---|
| **Fold Angle** | 0–360°. **180° = flat.** Towards 0° the cloth folds to the front of the pattern, towards 360° to the back. Uses: a pressed trouser crease, pleat directions. |
| **Fold Strength** | **0–20.** Higher holds the angle more firmly. 0 flattens; the Edit Sewing page uses 0 for a jacket sewn to its lining. |
| **Fold Rendering** | Soft or sharp pleat edges, only when Fold Arrangement is used on the line. Render only. |
| **Mode: Uniform / Variable** (new in **2026.1**) | **Uniform** (default): one angle along the whole line. **Variable**: the angle applies at one end and **tapers to flat (180°) at the other**. An **arrow** on the line points to the angled end, and a **⇄** button next to Variable swaps the ends. Example: a trouser crease fading out at the hem. |

- On symmetric lines, changing the mode or angle is mirrored to the other side; Remove Linked Editing first to edit one side.
- For Uran: `InternalLine.fold = { angle, strength }` already exists (schema: angle −π…π from flat, strength 0–100).
  - Map CLO's 0–360° with 180° flat to `angle = (180 − CLO°) × π / 180`. Check the sign against "towards 0° = folds to the front".
  - Map strength 0–20 onto the schema's range, or narrow the schema to 0–20.
  - Variable mode needs one more field, for example `fold.taper?: "start" | "end"` (the end that carries the angle). The solver
    would then scale the target angle linearly along the line, from the angled end to 0 (flat) at the other.

## Arrangement points (C6)
| Step | What happens | Source |
|---|---|---|
| Avatar Display ▶ **Show Arrangement Points** | Points appear round the avatar. They come from the **Bounding Volumes** round each body part (body, arms, legs, neck…) and sit on their curves. A point with no bounding volume is invisible. | [CLO 115001999287](https://support.clo3d.com/hc/en-us/articles/115001999287) |
| Select a piece, **hover** a point | A **preview** of the piece placed there. | same |
| **Click** the point | The **centre of the piece** goes on the point, wrapped round the bounding volume. If both the pieces and the points are symmetric, the mirror piece is placed on the mirror point too. | same |
| A piece longer than the volume (a cuff) | It wraps in a **spiral**. Fix: right-click it in 3D ▶ **Flip Wrap Direction** (one user says this didn't help them). | same |
| Afterwards: 3D Select/Move ▶ piece ▶ Property Editor ▶ **Arrangement** (only for pieces placed by a point) | **Point Name** (the point it sits on) · **Shape Style** (flat or curved round the volume) · **Position X / Y** (slide along the volume) · **Offset** (distance and curvature off the volume) · **Orientation** (turn on the volume). The gizmo still works for fine moves. | [CLO 115002101968](https://support.clo3d.com/hc/en-us/articles/115002101968-Arrangement-Property-Setting) |

For C6 (1e's `spec.arrangement`): a stored placement could be `{ point, style: "flat" | "curved", x, y, offset, orientation }` per piece.
That matches CLO's fields one to one. Uran's `placement.round` (`trunk`, `armLeft` …) is already a bounding volume in all but name.

Related, not read: Add / Edit Bounding Volume (115000431228), Add Arrangement Point (115000430768), Automated Arrangement Point
Creation (360001749467), Re-drape 3D Arrangement (ver 5.1).
