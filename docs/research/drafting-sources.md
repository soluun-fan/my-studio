# Drafting sources for L1–L8 (research, 2026-12-16)

Web research for the garments that have no written drafting method yet. **Nothing here is a source until the owner approves
it.** Drafting still comes only from methods written up in `docs/drafting/` with page or time references (see its README).
Every claim was checked on the live page on 2026-12-16. Page numbers marked (?) are a best reading of a garbled contents list:
check them against the book.

## Recommendation

Buy **Winifred Aldrich, *Metric Pattern Cutting for Menswear*, 5th ed. (2011)** to go with the Women's Wear book the engine
already follows (ALD). Upload its pages for shirts, jersey and leisure blocks, collars, jackets and overgarments. Then L1–L8
stay in one metric, measurement-based system and match the existing blocks. Use FreeSewing (below) only as a cross-check,
unless the owner accepts open-licensed code as a "written method".

## Per garment

| Garment | Book pages to upload | Open-licensed cross-check (FreeSewing, MIT) | Public domain (archive.org) |
|---|---|---|---|
| Shirt | Women's 6th: basic shirt block p.176. Menswear 5th: Ch.10 "Classic and casual shirts" p.119 | Simon (yoke, collar stand, collar, cuffs, plackets); Simone (bust version) | Vincent, *Shirts, Undergarments, Collars* (1890), `vincentmakingshirts18xx` |
| Hoodie | Women's 6th: casual / jersey blocks p.186, knitwear p.194. Menswear 5th: Ch.2 p.19 (?), Ch.3 p.27 (?) | Hugo (hood, pocket, rib), Huey (zip), Hannah | none suitable |
| Jacket | Women's 6th: tailored jacket blocks p.66, two-piece sleeve p.72. Menswear 5th: Ch.8 p.97 (?) | Jaeger (sport coat), Devon (denim jacket), Jett (bomber) | Vincent, *Jacket Cutting* (1897); Croonborg, *Supreme system: coats and vests* (1903) |
| Coat | Women's 6th: classic coat p.68, flat overgarment p.178. Menswear 5th: Ch.11 p.129 | Carlton, Carlita | Vincent, *Body Coats* (1893) |
| Jeans | Women's 6th: very close fitting trouser / jeans block p.54 (bottom width in the size chart p.11). Menswear 5th: Ch.2 (?) | none (nearest: Charlie chinos on Titan) | Croonborg, *Supreme system: trousers* (1903); Vincent, *Trousers, Breeches* (1905) |
| Polo | Women's 6th: jersey p.186, openings and collars Ch.10 p.147 (?). Menswear 5th: Ch.2 + Ch.7 "Openings and collars" p.79 (?) | none | none |
| Jumpsuit | No jumpsuit block found in Women's 6th; joining the bodice and trouser blocks would be a D-n decision | Onyx (one-piece), Opal (overalls) | none useful |

Women's 6th page numbers: Wiley's excerpt, "Types of blocks available in the book", p.13
(https://media.wiley.com/product_data/excerpt/57/14443350/1444335057-44.pdf). Menswear 5th: the publisher's contents page.

## FreeSewing

- Live repository: https://codeberg.org/freesewing/freesewing (the GitHub one was archived on 2025-04-02); designs v4.10.2.
- Code licence: MIT ("Copyright (c) 2022 Joost De Cock"); every design's `package.json` says MIT. Copying is allowed if the
  notice is kept. No licence was found for the docs and site text: ask before copying any prose.
- Its drafting uses body measurements plus ease options, but the method is code (`designs/<name>/src/*.mjs`), not a book.
  Most designs build on the Brian / Bent menswear blocks, not Aldrich, so their shapes won't match the current engine.

## Caveats

1. Vincent and Croonborg: inches, proportional "divisions of the breast" systems, 1900s tailoring ease. Poor primary
   sources; useful only as history. Both are public domain in the US (published before 1931); Vincent's UK status was not
   checked.
2. Hoodie and polo are knits: they belong in the tee engine (the dress engine refuses knits, SPEC §2.3), drafted from
   Aldrich's jersey blocks.
3. Aldrich's "form" blocks (jacket, coat, jeans) are fitted; its "flat" blocks (shirt p.176, overgarment p.178) are casual.
   Choose one deliberately per garment and record it in `docs/decisions.md`.
4. A full Aldrich PDF circulates on archive.org; it is a pirated copy. Don't use it; buy the book.
5. Bunka's series: no table of contents could be checked online, so no claims are made about it.
