# Drafting reference — index

These documents are the **drafting source of truth** for the dress engine (`src/lib/dress/`). They restate, in our own words and as formulas, the methods in the books below, with page references. The team should own a physical copy of the primary book and check every block against its diagrams.

## Sources

| Code | Book | Role |
|---|---|---|
| **ALD** | Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 5th ed. (2008) | **Primary system.** Every block follows ALD unless stated. |
| **SW** | Martin Shoben & Janet Ward, *Pattern Cutting and Making Up*, rev. ed. (1987/2011), ch. 1 | Cross-check for blocks, crown-height theory, straight-skirt method |
| **HJA** | Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed., ch. 4–6 | Technique reference only (dart manipulation, princess lines). Imperial and dress-form based, so **never** take numbers from it |
| GEO | Standard geometry | Circle skirts, gathered rectangles. No book needed |

## Coverage status

| Topic | File | Source pages read | Status |
|---|---|---|---|
| Measurements & size charts | `measurements.md` | ALD 10–15, SW 11–12 | ✅ ready (personal-measurement method ALD ch.13 **missing**) |
| Close & easy fitting bodice blocks | `bodice-block.md` | ALD 16–19, 29 | ✅ ready, verify against diagrams |
| One-piece sleeve + sleeve variations | `sleeve.md` | ALD 24–25, 50–55; SW 16, 21 | ✅ ready |
| Sleeveless armhole | `sleeve.md` | ALD 28 | ✅ ready |
| Dress blocks (one-piece, waist-seam) | `skirt-and-dress.md` | ALD 30 | ✅ ready |
| Straight skirt | `skirt-and-dress.md` | SW 14–19 | ✅ ready (SW method; replace with ALD ch.6 when available) |
| A-line, gored skirts; ALD tailored skirt block; waistbands | `tailored-skirt.md` | ALD 80–98 | ✅ written (2026-12-16) |
| Drafting for individual figures: measuring, toiles, fitting alterations | `individual-figures.md` | ALD 13, 178–190 | ✅ written (2026-12-16) |
| Tailored jacket and coat blocks, two-piece sleeve, hems, allowances, linings (L: jacket, coat) | `jacket-coat-blocks.md` | ALD 20–27, 129–130 | ✅ written, VERIFY points marked |
| Flat woven blocks: easy and simple trousers, simple skirts, flat overgarment and kimono (L: casual jacket, coat); jumpsuit note | `flat-woven-blocks.md` | ALD 132–148 | ✅ written; jumpsuit from ALDM overalls (`mens-casual.md`) |
| Men's classic and tailored shirt, classic trouser; men's shirt size chart (L: men's shirt, trousers) | `mens-shirt-trouser.md` | ALDM ch.1, 9, 10 | ✅ written; 1 cm seam allowance included in these blocks |
| Polo shirt (placket), hooded raglan track top, one-piece overalls (L: polo, hoodie, jumpsuit) | `mens-casual.md` | ALDM ch.3, 4 | ✅ written |
| Men's classic and easy suit jacket, suit two-piece sleeve, completion (L: men's jacket) | `mens-suit-jacket.md` | ALDM ch.8 | ✅ written; collar and rever (ch.7 refs. 8–10) still to write |
| Circle / gathered skirts | `skirt-and-dress.md` | GEO | ✅ ready |
| Dart transfer, princess seams, necklines, openings | `adaptations.md` | ALD 38–43 | ✅ ready |
| Seam allowances, markings, trueing | `adaptations.md` | ALD 32–36 | ✅ ready |
| Facings, linings; empire / dropped / shift / princess dresses | `dress-adaptations.md`, `jacket-coat-blocks.md` | ALD 40, 74, 109–130 | ✅ written; dropped waist needs a decision |
| Shirt block, shirt sleeve, cuff, shirt collar (L: shirt) | `shirt-block.md` | ALD 40, 72, 140–141 | ✅ written, VERIFY points marked |
| Jersey tee / easy / track suit blocks, raglan, hoods, polo collar (L: hoodie, polo, tee) | `jersey-blocks.md` | ALD 72, 150–157 | ✅ written; polo placket from ALDM (`mens-casual.md`) |
| Very close fitting trouser / jeans block, jeans and hipster; men's jeans blocks (L: jeans) | `jeans-block.md` | ALD 13, 106–108; ALDM ch.3 | ✅ written |

**Pages still needed:** none for ALD Women's Wear since 2026-12-16 (the owner supplied the whole book, below). Skirts, dresses, facings and individual figures are now written up.

**The books on this machine (owner, 2026-12-16).** The owner has supplied both Aldrich books as PDFs. They are kept **outside
git**, in `~/Desktop/uran-sources/books/`, shared by every clone on this Mac. **Never commit, push or quote them at length:**
write each method up in our own words with page references, as above.
- `Aldrich - Metric Pattern Cutting for Womens Wear (5th ed, 2008).pdf`: ALD, the same edition the engine follows. It holds
  the pages listed as still needed above (skirts p.79–98, dresses / jackets / coats p.109–130, individual figures p.177–190),
  and the blocks for L1–L8: shirt block p.140, flat overgarment and kimono blocks p.142, jersey / tee / track suit blocks and
  hoods p.150–157, knitwear p.158, close fitting stretch blocks p.164, very close fitting trouser / jeans block p.106,
  tailored jacket and coat blocks p.20–23, two-piece sleeve p.26, collars ch.5 p.69–78 (polo collar p.72).
- `Aldrich - Metric Pattern Cutting for Menswear (ISBN 9781118372050).pdf`: the menswear book (code: ALDM). This copy is watermarked "OceanofPDF.com", an unauthorised ebook site: the team should buy the book (print ISBN 9781405182935) and use the bought copy; methods written up from it stay valid. The ebook has no printed page numbers: cite chapter and section.

## Conventions for the engine

- **Book units are cm. Engine units are mm.** Convert at input: `mm = cm × 10`.
- Coordinate system for every draft: origin at the draft's point `0`, **x positive towards centre front (right), y positive downward**. ALD drafts the back on the left and the front on the right, on one rectangle.
- "Square down / up / across" means draw a line perpendicular to the reference line: down = +y, up = −y, across = ±x along the current line.
- "A–B = n" means point B is placed at distance n from A along the direction just stated.
- **Stable point IDs:** keep the book's numbers as IDs, prefixed by block, e.g. `bodice.close.11` = back shoulder point. Add semantic aliases (`back_shoulder_point`) in a map. Geometry overrides anchor to these IDs (SPEC §6.3).
- Size-group lookups (armhole curve guides, sleeve ease) use the **bust** measurement to pick the size group (see `measurements.md` §4).
- Every function cites its source, e.g. `// ALD p.16 step 2–3`.
- Wherever a step below says **VERIFY**, the text alone was ambiguous. Implement the stated interpretation, mark it with `// VERIFY(ALD p.x)`, and have the pattern-maker confirm it against the book's diagram.
