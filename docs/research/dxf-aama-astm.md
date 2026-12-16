# DXF AAMA / ASTM import

## What differs
**The exact AAMA-292 text was not found**, so do not hard-code two strict dialects. Write one tolerant reader and treat the dialect as a hint.

| Topic | ASTM D6673 | AAMA | Confidence |
|---|---|---|---|
| Structure | One BLOCK per piece, placed by INSERT | Same idea | Sourced |
| Layers | Numbered 1-15 and 80-87 | Numbered. Some numbers differ, per two secondary sources that do not list them | Partly sourced |
| Sew line | Layer 14 | Can arrive as **internal lines (layer 8)**. Optitex describes seam allowance marked this way for AAMA/ASTM import | Sourced, not AAMA-only |
| Notches | Layer 4, typed 80-83 | Coded points | Sourced |
| Grading | `# n` text at the point plus a `.RUL` file | Grade rules attached to points | Sourced |
| Units | Text line, often vague | Same | Sourced |

ASTM layers: 1 outline and text, 2 turn points, 3 curve points, 4 notches, 5 grade reference, 6 mirror/fold, 7 grain, 8 internal lines, 9 stripe, 10 plaid, 11 cutouts, 13 drill holes, 14 sew line, 15 annotation, 80 T-notch, 81 castle, 82 check, 83 U-notch, 84-87 quality curves for 1, 8, 11, 14. Layers 0 and 12 are unused. The standard was withdrawn in 2019.

Sources: [Patro DXF-ASTM notes](https://fabricesalvaire.github.io/Patro/resources/file-format/dxf-astm.html), [Optitex import guide](https://help.optitex.com/1382687/Content/Optitex_2D/Import_best_practices_for_standard_formats.htm), [Minerva comparison](https://minervapatterns.com/blog/dxf-aama-vs-dxf-astm), [Dat-PatternMaking format notes](https://github.com/datnguyen66/Dat-PatternMaking).

## Test files
Expected values are in `tests/fixtures/dxf/expected.txt` (mm and cm2, measured with the Python library ezdxf, which is independent of uran).

| File | What it tests |
|---|---|
| `seamlint/real-foundation-skirt-astm.dxf` | 4 pieces, darted front, notches on layer 4, dart and pleat note as text |
| `seamlint/real-cycling-knickers-astm.dxf` | 7 pieces, layer 4 **and** 80 notches, pieces with no grainline |
| `seamlint/real-cycling-knickers-wb-mismatch-astm.dxf` | Waistband lengthened on purpose to 900 mm. Import should pass, seam check should flag it |
| `seamlint/real-waist-astm.dxf` | 7 pieces, layer 11 cutouts |
| `seamlint/real-collar-astm.dxf` | One small curved piece with no notches |
| `seamlint/astm-layer14-blocks.dxf` | Hand-made minimum. One block has a sew line but **no outline** |
| `dat-pattern-making/tee_base_M.dxf` | Knit tee, units in both header and text, fold on layer 6 |
| `dat-pattern-making/tee_graded.dxf` | 12 blocks = 3 pieces x 4 sizes |

Both folders are MIT licensed, so keep each `LICENSE` beside the files. The "real" Seamlint files are named that by their author. I could not confirm which program exported them. The Dat tee is a generated sample.

`fetch-unlicensed.sh` downloads 6 more files (5 DXF, 1 RUL) that have **no licence**. Use them locally and keep `_local/` out of git. Their expected values are in `expected-local.txt`. The important one is `Polo_shirt_001.dxf`, whose header says it came from Browzwear's DXF converter. It is the only confirmed commercial CAD export here.

## Traps found by opening the files (Measured)
1. **cm, not mm.** The polo declares `UNITS: METRIC_CM` and its back spans 75 units. Others say `METRIC` and mean mm. Rule: explicit text, then `$INSUNITS`, then a size guess the user confirms.
2. **Missing block.** The polo INSERTs `SLV_1_M`, which is not defined. Warn and continue.
3. **Spaces in names:** `FRONT _M`, `COLLAR STAND_M`.
4. **No layer 14 and no layer 4** in the polo. Its layer 8 holds only short internal lines, so do not promote layer 8 to a sew line unless it forms a closed loop inside the outline.
5. **POINTs on layer 1** in the polo, lying on the outline. Meaning unclear. Do not read them as notches.
6. **Horizontal grain.** In the polo the grain runs along x, so pieces arrive turned 90 degrees. Rotate by the grainline.
7. **Notch data in odd groups.** Seamlint notch POINTs carry group 30 (10), 39 (7.5 or 11.5) and 50 (angle). These look like depth, width and angle. Never use group 30 as a z coordinate.
8. **Notches as LINEs** on layer 4: `notches_as_lines.dxf`. The Dat tee has both a POINT and a LINE for the same notch, so de-duplicate.
9. **Open flag on closed outlines.** The `names_*` and `notches_as_lines` files have flag 70 = 0. Close by comparing endpoints.
10. **Text without a key.** Seamlint pieces write `back` and `Fabric, Cut 2`. Others write `Piece Name: BACK`. Match keys without regard to case, and fall back to the block name.
11. **Encoding.** `names_shiftjis.dxf` is CP932, `names_utf8.dxf` is UTF-8, both R12. Cyrillic piece names will meet the same problem: try UTF-8, then `$DWGCODEPAGE`, then CP1251.
12. **No blocks at all:** `trouser_pattern.dxf` has 9 outlines in ENTITIES on layer `1_CUT`.
13. **Export as R12.** Valentina's tracker reports that CLO reads only the R10 DXF version of its files (https://gitlab.com/smart-pattern/valentina/-/issues/148), so test uran exports in CLO itself.
