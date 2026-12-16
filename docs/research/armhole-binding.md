# Armhole binding length

## Recommended rule
`strip length = k x armhole sew-line length + 2 x end seam allowance`

| Strip fabric | k | Basis |
|---|---|---|
| Jersey, moderate stretch | **0.90 (default)** | Seamwork gives 0.9 for a neckline **or armhole** |
| Very stretchy or rib | 0.80-0.85 | Craftsy/Bluprint: near 80 % for stretchy rib, 90 % for jersey |
| Low stretch | 0.95 | Peekaboo: 90 % for cotton-lycra, 95 % for less stretch |
| Woven bias | 1.00 | **No source found.** General practice only |

Keep the 85 % neckband rule for necklines and give the armhole its own value. Let the user edit k, and warn below 0.75 or above 1.0 for knits.

## Evidence
- Seamwork is the only source found that names the armhole: opening x 0.9. It also advises narrow armhole bands, about 3/8 in (1 cm) or less finished, because the curve is deep and can gape. https://www.seamwork.com/tutorials/how-to-bind-knit-edges-the-ultimate-guide
- Craftsy/Bluprint covers any bound opening: 80-90 %, chosen by stretch. https://www.mybluprint.com/post/how-to-make-attach-your-own-knit-fabric-binding
- Peekaboo covers necklines, in an article on necklines and armholes: 90-95 %. https://peekaboopatternshop.com/our-blog/binding-knit-fabric
- Life Sew Savory, neckline: 80 % for a wrapped binding, 85-90 % for a folded band. So the two constructions may need different values. https://lifesewsavory.com/?p=341399
- FreeSewing, neckband option: 80-85 % for swim fabric, 75 % for rib. https://freesewing.eu/docs/designs/onyx/options/neckbandlength
- **Dissent:** FreeSewing also argues the length cannot really be calculated, because it depends on stretch, and suggests attaching the strip before closing the last seam. https://freesewing.org/docs/sewing/knit-binding

These are home-sewing sources, not factory specifications. Aldrich menswear, in the pages I could read, gives no strip length.

## Implementation
- Measure the **sew line**, front plus back, after the shoulder is joined (Inferred: the sources just say "the opening").
- Example: 50.0 cm armhole, 1 cm ends -> 50 x 0.90 + 2 = 47.0 cm.
- Ease the strip evenly. A tighter strip under the arm and a looser one at the shoulder is a refinement with no source here.
