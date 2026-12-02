# CLO 3D — reference for our 3D and UI/UX

Researched 2026-12-02 from CLO's public support centre, community answers and release coverage (sources at the end).
Some CLO manual pages need a login; those were not read, so anything below that comes only from search
snippets is marked *(snippet)*.

**Why this exists:** to learn from the industry-standard 3D garment tool when we design the dress studio's UI and a
future 3D view. **Rules:** we borrow *interaction patterns*, never CLO's look, names, icons or assets. 3D is out of
scope for v1 (SPEC §2.2): the 3D sections are input for a later phase and need a SPEC change before any build.

---

## 1. The mental model in one picture

```
┌ Library ┐┌──────── 3D Garment window ────────┐┌──── 2D Pattern window ────┐┌ Object Browser ┐
│ fabrics ││ avatar + draped garment            ││ flat pieces, sewing lines ││ fabrics, pieces│
│ avatars ││ vertical toggle bar (display)      ││ vertical toggle bar       ││ ─────────────  │
│ garments││ simulate · arrange · fit maps      ││ edit · sew · notch · SA   ││ Property Editor│
└─────────┘└────────────────────────────────────┘└───────────────────────────┘└────────────────┘
                     Mode switch (top right): Simulation · Print Layout · Emulator
```

- **Two synced views of one garment.** The 2D window is where patterns, seamlines and textures are made and edited;
  the 3D window is where the garment is arranged, draped and inspected. Selecting in one highlights in the other;
  sewing lines appear in both.
- **Three side panels.** *Library* (far left: fabrics, avatars, garments, favourite folders). *Object Browser*
  (everything in the scene, Fabric tab by default). *Property Editor* (properties of whatever is selected).
- **Modes, not more windows.** *Simulation* (make, sew, drape), *Print Layout* (place pieces on fabric/prints,
  fabric consumption, printable layouts), *Emulator* (enter measured fabric values from their fabric kit).
- **Right-click pop-up menus** in both windows for the tools relevant to what's under the cursor.
- **Vertical toggle bars** down the edge of each window, one icon per display layer, most with a shortcut.

## 2. How a flat pattern becomes a 3D garment (the pipeline)

| Step | What CLO does | Notes for us |
|---|---|---|
| 1. Mesh | Each 2D piece is meshed. **Particle distance** (PD) = average spacing of mesh points; range 0.8–700 mm. Smaller PD → finer folds, slower. Staff say PD shouldn't change fabric behaviour (users report very small PD softens fabric). Typical workflow: coarse PD while building, fine PD at the end. | Our tee preview already grids each piece (`gridGeometry`). A quality slider = PD. |
| 2. Arrange | Pieces are placed around the avatar on **arrangement points**, which sit on **bounding volumes** (shells around body parts). Points are symmetric by default; clicking a point wraps the piece there; **Flip Wrap Direction** reverses it; pieces can still be dragged after. Arrangement-point size is adjustable for small avatars. | Our pieces know their role (bodice front/back, sleeve…). Auto-arrange from piece ID is easier than CLO's manual click. |
| 3. Sew | **Segment sewing** (whole edge ↔ whole edge), **free sewing** (user-picked start/end), and **M:N** variants (several segments ↔ several; if total lengths differ, the N side is split in proportion to M). Possible in 2D or 3D; lines show in both. Unlink M:N to edit lines one by one. | We already have the seam graph: `SeamPair` = segment sewing with intended ease. Sewing is derived, never hand-made. |
| 4. Simulate | One **Simulate** toggle runs the cloth solver. **CPU** (default, stable) or **GPU** (faster; staff call it less stable with layered/folded seams and suggest it for quick build-up, then switch back). Layers and a **Sublayer** tool order overlapping pieces. | A browser can't match CLO's solver. See §6 for the phased plan. |
| 5. Fabric physics | Fabric Property Editor ▶ Physical Property ▶ Detail: **Stretch** weft / warp / **shear**; **Bending** weft / warp (stiff denim/leather high, silk low); **Buckling ratio** (≈100 % bends easily: silk/jersey; ≈0 %: denim/wool); **Buckling stiffness** (% of bending at folded corners); plus density, thickness, friction *(snippet)*. Presets per fabric type; measured values via their fabric kit. | Map to our `fabric` field: light / medium / heavy woven → 3 presets. No raw sliders for beginners; Pro can open them. |
| 6. Evaluate fit | **Stress map** (kPa along the grain; red = high), **Strain map** (% stretch from rest; *Global* = one scale for all fabrics, *Fabric* = each fabric's own limit), **Fit map** (tightness: where fabric hits its strain limit), **Pressure map** (garment pressure on the body). **One map at a time.** Click a point to read its value. Staff: stress ≠ pressure. | Strongest idea to adopt: a colour map + legend + click-to-read. Even without cloth sim we can colour *ease* (garment − body) per zone. |
| 7. Inspect & present | Display styles: thick textured (Alt+1), textured (Alt+2), thick monochrome (Alt+3), monochrome (Alt+4), translucent (Alt+5), back side, **random colour per piece** (Alt+W), wireframe (Alt+9). Toggles for seamlines, internal lines, threads (sewing lines), pins, garment measurements, avatar, arrangement points, bounding volumes, joints, avatar measures, fitting suit, shadows, ground grid. **Quality render** and a **schematic render** for tech-pack flats. | Our "Flat" tab = their schematic render. Random-colour pieces is a cheap, great teaching aid. |

### Avatar
- **Avatar Editor** has four sections: size, measurements, arrangement, fitting suit. You type circumference, height
  and length values; linked values auto-adjust to keep the body proportional. Locking many "detailed" measurements
  can make the body look unnatural. Custom tape measures exist but aren't tied to the body's landmark database;
  exportable as CSV. Imported OBJ/FBX avatars usually can't be resized.
- **Lesson:** a body driven by the *same* measurement profile as the pattern is what makes a fit preview credible.
  Our tee mannequin already does this (`bodyProfile` depends only on measurements).

## 3. 2D pattern window (what pattern-makers expect)

- **Edit Pattern vs Transform Pattern:** separate tools for editing points/segments vs moving whole pieces;
  selection behaviour differs per tool. Confusing for beginners; worth avoiding by making selection context-aware.
- **Notches** on outlines and internal lines: add, move, split a segment equally, set type/direction. Notches carry
  onto the seam allowance automatically.
- **Seam allowance** per outline segment or internal line. Imported net patterns get seamlines added around them.
- **Grading** (add/apply grading, trim grading) and **POM** (points of measure: create, edit 2D POM) for tech packs.
- **2D toggle bar:** topstitches, puckering, pattern names, annotations, grainlines, etc.
- **Reset 2D Arrangement** re-lays 3D pieces from the 2D layout; **Reset 3D Arrangement** returns to the pre-sim
  state. Stray unused pieces shift the 3D centre: CLO advises deleting them.

## 4. UI/UX patterns worth adopting (mapped to our app)

| CLO pattern | Our version | When |
|---|---|---|
| Synced 2D ↔ 3D selection | Hover a piece/edge in Pattern view → highlight its partner seam (SPEC §4.6); later the 3D part. Our tee studio already shares `PieceId` selection. | M2 |
| Vertical toggle bar for display layers | A compact layer bar on the canvas: seam line · cut line · grainline · notches · construction points (Pro) · labels. One shortcut each. | M2 |
| Object Browser + Property Editor | Our **Inspector**: select a piece/edge → lengths, seam pair, allowance, partner. Never a raw property dump. | M2 |
| Modes (Simulation / Print Layout) | Our canvas tabs **Flat · Pattern · Layout** (SPEC §4.6). Same idea, fewer, clearer names. | M2/M6 |
| Print Layout: consumption | Layout tab: fabric width 110/140/150, folded/open, length needed, utilisation % (warn < 65 %). | M6 |
| One fit map at a time + legend + click to read | **Ease map** on the flat/3D: colour each zone by ease vs body (tight → loose), legend in cm, tap to read. Works without cloth sim. | v1.1 |
| Random colour per piece | "Colour pieces" toggle: each piece a distinct colour in Pattern/Flat/3D, matching in the cut list and sewing steps. | M2 |
| Check sewing line lengths | Already ahead: our validation computes every seam pair. Show it on canvas (red edge + mm difference). | M2 |
| Right-click context menus | Context menu on a piece/edge (Pro): edit, partner seam, notch, allowance. | M5 |
| Schematic render for tech packs | Our Flat drawing, generated from the spec, not from 3D. | M2 |
| Fabric presets, expert sliders hidden | `fabric` chip (light/medium/heavy); Pro reveals numbers. | M2 |

**Things to avoid** (common CLO complaints): steep learning curve, many overlapping tools for similar jobs (Edit vs
Transform, segment vs free vs M:N sewing), hand-placing pieces before every simulation, and manual sewing. Our
engine knows the seams, so **sewing and arrangement should be automatic** and invisible to beginners.

## 5. Where we deliberately differ

- **Engine first:** CLO lets you draw any shape and then simulates it. We draft *correct* patterns from measurements
  (Aldrich) and the 3D only *shows* them. Accuracy lives in 2D validation, not in the sim.
- **Users:** dressmakers and home sewers on a laptop/tablet in Mongolian, not technical designers on a workstation.
- **Simple by default:** chips and sliders; Pro mode for construction points, formulas and geometry edits.

## 6. Recommendation for our 3D (needs a SPEC §2.2 change first)

1. **Phase A — "sewn shape" preview (low risk, deterministic).** Reuse the tee studio approach: each piece is a grid
   over its 2D outline, with the flat shape and a sewn shape on the body as two morph states and an "explode" slider
   between them. Sewn shape comes from the measurement-driven body + our seam graph (auto-arranged by piece ID).
   Add **random piece colours**, **seam threads**, and an **ease map** (garment − body per zone) with legend and
   tap-to-read. No cloth physics, so it can't show drape folds; label it a fit *preview*.
2. **Phase B — real drape (research).** A position-based (XPBD) cloth solver on WebGPU, mesh from our pieces at a
   chosen particle distance, sewing constraints from `SeamPair`s, fabric presets mapped from light/medium/heavy
   (stretch, shear, bending, buckling), then **strain/fit maps** like CLO's. Big effort; only after the dress family
   passes physical muslin tests (SPEC §14 scope-creep risk).

---

## Sources

- [CLO — 2D Window](https://support.clo3d.com/hc/en-us/articles/115000374127-2D-Window)
- [CLO — Modes](https://support.clo3d.com/hc/en-us/articles/115000297567-Modes)
- [CLO — 3D Vertical Toggle Icons](https://support.clo3d.com/hc/en-us/articles/115001025968-3D-Vertical-Toggle-Icons)
- [CLO — 2D Vertical Toggle Icons](https://support.clo3d.com/hc/en-us/articles/360011148874-2D-Vertical-Toggle-Icons)
- [CLO — Library Window](https://support.clo3d.com/hc/en-us/articles/115000527827-Library-Window)
- [CLO — Quickstart](https://support.clo3d.com/hc/en-us/articles/115016034548-Quickstart) *(snippet; login required)*
- [CLO — Menu](https://support.clo3d.com/hc/en-us/articles/115000409987-Menu)
- [CLO — Arrange Pattern with Arrangement Points / Flip Wrap Direction](https://support.clo3d.com/hc/en-us/articles/115001999287-Arrange-Pattern-with-Arrangement-Points-Flip-Wrap-Direction) *(snippet)*
- [CLO — Add Arrangement Point](https://support.clo3d.com/hc/en-us/articles/115000430768-Add-Arrangement-Point) *(snippet)*
- [CLO — Arrangement](https://support.clo3d.com/hc/en-us/articles/360000085208-Arrangement) *(snippet; login required)*
- [CLO — Add/Edit Bounding Volume](https://support.clo3d.com/hc/en-us/articles/115000431228-Add-Edit-Bounding-Volume) *(snippet)*
- [CLO — M:N Segment Sewing](https://support.clo3d.com/hc/en-us/articles/115012380868-M-N-Segment-Sewing) *(snippet)*
- [CLO — M:N Free Sewing](https://support.clo3d.com/hc/en-us/articles/115012380848-M-N-Free-Sewing) *(snippet)*
- [CLO — 3D Sewing](https://support.clo3d.com/hc/en-us/articles/360007863993-3D-Sewing) *(snippet)*
- [CLO — Sew Blocks](https://support.clo3d.com/hc/en-us/articles/360001216867-Sew-Blocks) *(snippet)*
- [CLO — Particle distance article](https://support.clo3d.com/hc/en-us/articles/115000414447) *(snippet)*
- [CLO community — 6 Things to Know About Particle Distance](https://support.clo3d.com/hc/ja/community/posts/360002664467-6-Things-to-Know-About-Particle-Distance)
- [CLO community — The optimal value of a particle distance](https://support.clo3d.com/hc/zh-cn/community/posts/360002728827-The-optimal-value-of-a-particle-distance-PD)
- [CLO — Adjust Stretch Weft/Warp, Shear](https://support.clo3d.com/hc/en-us/articles/115000483087-Adjust-Stretch-Weft-Warp-Shear) *(snippet)*
- [CLO — Adjust Bending Weft/Warp](https://support.clo3d.com/hc/en-us/articles/115000483187-Adjust-Bending-Weft-Warp) *(snippet)*
- [CLO — Adjust Buckling Ratio](https://support.clo3d.com/hc/en-us/articles/115002797808-Adjust-Buckling-Ratio) *(snippet)*
- [CLO — Adjust Buckling Stiffness](https://support.clo3d.com/hc/en-us/articles/115002685527-Adjust-Buckling-Stiffness) *(snippet)*
- [CLO — Garment Fit Maps](https://support.clo3d.com/hc/en-us/articles/360000436368-Garment-Fit-Maps) *(snippet)*
- [CLO — Strain Map](https://support.clo3d.com/hc/articles/115012227287-Strain-Map) and [Fit Map: Strain Map (new)](https://support.clo3d.com/hc/en-us/articles/56500755006617--Fit-Map-Strain-Map) *(snippet)*
- [CLO — Stress Map](https://support.clo3d.com/hc/en-us/articles/115012227307-Stress-Map) *(snippet)*
- [CLO community — Difference between stress map and strain map](https://support.clo3d.com/hc/en-us/community/posts/900003118523-Difference-between-stress-map-and-strain-map)
- [CLO community — GPU simulation: CPU 100 % / GPU 4 %](https://support.clo3d.com/hc/en-us/community/posts/360040731753-GPU-SIMULATION-CPU-100-GPU-4)
- [CLO — Adjust Avatar Size](https://support.clo3d.com/hc/en-us/articles/33854094900633-Adjust-Avatar-Size) *(snippet)*
- [CLO community — Avatar Editor measurements greyed out with custom avatar](https://support.clo3d.com/hc/en-us/community/posts/360034812853-Avatar-Editor-Measurements-Grayed-Out-with-Custom-Avatar)
- [CLO — Notch](https://support.clo3d.com/hc/en-us/articles/115015735467-Notch) · [Edit Notch Properties](https://support.clo3d.com/hc/en-us/articles/115013369268-Edit-Notch-Properties) · [2D Seam Allowance](https://support.clo3d.com/hc/en-us/articles/115015714428) · [Manual (grading, POM)](https://support.clo3d.com/hc/en-us/categories/115000064648-Manual) *(snippets)*
- Release coverage: [CLO 2025.0 (Cimdata)](https://www.cimdata.com/de/industry-summary-articles/item/27364-clo-2025-0-is-officially-here), [CLO newsroom 1087](https://clo3d.com/en/resources/notices/1087), [CLO newsroom 1158](https://clo3d.com/en/resources/notices/1158), [CG Channel — MD 2025.2](https://www.cgchannel.com/2025/11/clo-virtual-fashion-releases-marvelous-designer-2025-2/)
