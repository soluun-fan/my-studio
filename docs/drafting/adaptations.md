# Adaptations, finishing and pattern information

Sources: ALD p.32–43. Technique cross-check: HJA ch.4 (dart manipulation), ch.6 (stylelines).

## 1. Dart transfer (ALD p.38)
- **Rule:** a bust dart may be moved anywhere around the bodice as long as its point stays at the bust point. The same applies to the back shoulder dart, with its point at the shoulder blade.
- **Method (slash and close):** draw a line from the new dart location on the outline to the bust point. Cut along it, close the original dart (rotate about the bust point), and the new opening becomes the dart. Engine: rotate the sub-polygon between the old and new dart legs about the bust point by the dart angle.
- Positions to support: shoulder (block default), underarm/side, armhole, neckline, CF, waist (French dart = bust + front waist dart combined at the lower side seam).
- **Final dart length:** shorten the bust dart 2 cm from the bust point (ALD p.32, p.38).
- Back shoulder dart can move to the neckline or armhole the same way.

## 2. Princess seams (ALD p.42 #7, #8; HJA ch.6)
- **`princess_shoulder` (#7):** transfer the bust dart to the centre of the shoulder. Draw the panel line from the shoulder dart through the bust point to the top of the waist dart, then along the waist dart. Back: from the back shoulder dart to the back waist dart. Cut into centre and side panels. Curve the panel seams smoothly over the bust (no point), and shape the waist at the panel bases.
- **`princess_armhole` (#8):** draw a curved panel line from the mid-armhole (between the front pitch and the shoulder) to the waist dart, passing through or near the bust point. Draw a guide from the panel line to the bust point, close the bust dart into it, and true the seam curves. Back: from mid-armhole (between the back pitch and shoulder) to the back waist dart.
- If the seam does not pass through the bust point, a small dart or ease must remain (ALD p.42). Engine: the panel line must pass within 1.5 cm of the bust point, otherwise keep a residual dart and warn.
- **Validation:** paired panel seams are equal length (±1 mm), except over-bust ease ≤ 0.5 cm on the side-front panel, marked with notches.

## 3. Necklines (style lines drawn on the block)
Params (cm, measured on the block): `frontDepth` (below the block CF neck point 21), `width` (shoulder distance from the neck point along the shoulder), `backDepth`.
| neckline | defaults (front depth / width / back depth) | shape |
|---|---|---|
| round | 0 / 0 / 0 (block neck) | block curve |
| scoop | 8 / 3 / 2 | curve, squared at CF |
| v | 15 / 2 / 2 | straight to CF, slight hollow 0.3 |
| square | 10 / 3 / 2 | horizontal from CF, then vertical-ish to shoulder, corner radius 0.5 |
| boat | 2 / 5 / 2 | shallow, wide curve |
Rules:
- Front and back width at the shoulder must be equal, so the shoulder seams still match.
- **Low-cut gape correction (ALD p.40):** if `frontDepth > 6`, move the bust dart to the underarm, draw the neckline, add a 0.6 cm dart from the neckline to the bust point, close it, and true the neckline. Apply automatically.
- Defaults are ours. **TODO(pattern-maker)** sanity-check them.

## 4. Openings (ALD p.40)
- **Front buttons (`front_buttons`):** buttonholes on the CF line, overlapping it by 0.2 cm toward the edge. Button stand = button diameter-based (default 2.0–2.5 cm). Extended facing: fold along the outer edge and trace the facing line (default facing width 6 cm at the hem, 4 cm at the shoulder).
- **Zips:** see `skirt-and-dress.md` §8.

## 5. Seam allowances (ALD p.34)
Blocks and patterns are nett. Allowances are added per edge at the end:
| edge type | allowance |
|---|---|
| basic seams (side, shoulder, waist, panel, sleeve underarm) | 1.5 cm (ALD range 1–1.5; we use 1.5 for home sewers) |
| enclosed seams (neckline with facing, armhole with facing, collar, cuff) | 1.0 cm (ALD says 0.5 for industry; 1.0 is easier at home: **[DECIDE]**) |
| armhole with set-in sleeve | 1.0 cm |
| zip opening | 2.0 cm |
| hems | straight skirt 4 · A-line 3 · circle 1 · sleeve 2.5 · (ALD range 1–5) |
| fold line | 0 |
Mark the allowance on the pattern with a cut line and a stitching line.

## 6. Pattern information (ALD p.35) — every piece must show
Piece name (mn + en) · CB / CF markings · cut quantity · fold indicator · balance marks (notches) · seam allowance note · construction marks (darts, buttonholes, pockets, gather ranges) · grainline arrow · size / client name · project ID + revision.

## 7. Grain and lays (ALD p.36)
- Vertical lines (CF, CB, sleeve centre) run parallel to the warp (selvedge).
- Bias cuts are out of scope in v1 (`unsupported: bias_cut_body`). Circle-skirt panels are naturally partly on the bias. Warn in the sewing steps.
- Directional / nap fabrics require all pieces in one direction (layout flag).
- Benchmark: manufacturers aim for ~80% fabric utilisation. Our layout estimate should report utilisation, and anything under 65% should trigger a suggestion (e.g., a different width or fold).
