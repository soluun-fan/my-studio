# Photo → 3D, much more accurate: research and plan (2026-12-20)

For the owner and the Claude sessions who build it. Builds on `docs/photo-to-3d.md` (stages A–H, P0–P4 done 2026-12-11);
its rules still hold: the AI only **chooses**, our own code draws every centimetre, the 3D is always the sewn pattern.

## 1. Where we are

- **What a photo can become today:** 4 kinds × 3 fits × 6 necklines × 3 skirt shapes, a sash, plus lengths. Anything else
  (collar, hood, cuffs, pockets, buttons, raglan, puff sleeve, pleats …) is only *named* as "not drafted" (`UNDRAFTED_DETAILS`).
  So a shirt with a collar and a placket comes out as a plain tee, however well it is read. **This is the main limit.**
- **Last eval (`evals/results/2026-12-11.json`, 10 rendered pictures):** kind 90 %, fabric 30 %, measured length off by
  11 cm on average, sleeve 3.4 cm. Ten pictures is too few to steer by.
- **Readers:** Claude Haiku 5.5 first, then Gemini, Groq, local Ollama (both keys checked working locally 2026-12-18).

## 2. What similar systems do (2024–2026)

| System | How | Lesson for us |
| --- | --- | --- |
| **GarmentCode / GarmentCodeData** (ETH, ECCV 2024) | Garments as programs of parametric **components** (bodice, sleeve, collar, cuff, skirt, waistband…); 115 000 designs sampled from it, draped (XPBD) on random bodies | The "many little elements" idea, done: a library of parts with parameters, sewn by rule. Their part list is a ready checklist |
| **ChatGarment** (MPI, CVPR 2025) | Fine-tuned VLM writes a GarmentCode JSON; GarmentCode draws the pattern; also edits by chat | Same split as ours (AI → spec → drafting). Needed training data from their own renders |
| **NGL-Prompter** (MPI, Feb 2026) | **No training.** A "Natural Garment Language": GarmentCode re-worded so a VLM understands it; the VLM fills attributes, a deterministic parser makes valid patterns. Beat ChatGarment in a user study (4.80 vs 2.54 / 9); handles layered outfits | **Closest to us, and the cheapest win.** How the choices are *named and described* to the model matters as much as the model |
| **AIpparel** (Stanford, CVPR 2025) | Multimodal LLM predicts the pattern itself (120 000 garments) | Predicting geometry needs huge training; not our route (rule 1) |
| **Sewformer** (SIGGRAPH Asia 2023) | Transformer image → panels, trained on 1 M rendered images | Same lesson: synthetic renders with known patterns are the data |
| **Image2Garment** (Jan 2026) | ChatGarment for the pattern, then the VLM reads **fabric attributes** (fibre, knit/woven, weight, thickness) as JSON, and a small table maps them to physics | Fixes our weakest field: ask for fabric *properties*, map to a preset in our code |
| **Dress-1-to-3** (2025) | Coarse pattern, then refined by simulating and comparing renders with the picture | Render-and-compare as a final check; we can do it without a differentiable solver (few discrete candidates) |
| **Fashionpedia** (Google, ECCV 2020) | Expert ontology: 27 garment types, 19 parts, 294 attributes (neckline, collar, lapel, sleeve, pocket…) | The vocabulary: which parts and which names photos really show |

## 3. The plan

**Principle:** accuracy = (how many real garments our elements can express) × (how well the model picks among them) ×
(how well pixels measure the numbers). Today the first factor is the bottleneck, so most of the work is the element library.

### E0. Measure first (small, do before anything else)
- Grow the rendered eval set from 10 to **200+** with `npm run eval:render`: every element and option on bodies of three
  sizes, four views, plain and printed. Labels are exact because we drafted them (GarmentCodeData's method).
- Add 40+ real photos (owner's permission rules, `photo-to-3d.md` §11). Report **per element**: chosen right, and cm error.
- Record today's numbers as the baseline. Every later step must beat it; no field may fall more than 3 points.

### E1. The element library ("many little elements ready")
One element = one parametric drafting module with a fixed shape: `draft(params, body) → pieces + seams to its neighbours`,
sewn into 3D by the existing pipeline, with a drape test, a thumbnail, and its **words** (E2). Built one at a time, each
landing only with its tests green. First batch, ordered by how often photos show them:
1. **Sleeves:** sleeveless (armhole band), cap, set-in short/¾/long (exist), raglan, drop shoulder, puff, bishop, bell; **cuffs**.
2. **Collars and necklines:** polo, shirt collar on stand, mandarin, peter pan, hood; cowl and sweetheart necklines.
3. **Closures:** button placket (front, polo), zip (centre front, back), wrap front.
4. **Hems and lengths:** curved shirttail, high-low, side slits; crop.
5. **Bodice shaping:** darts, princess seams, yoke.
6. **Skirts:** A-line, circle (exist in dress), tiered, pleated, wrap; **trousers:** leg shape (straight, wide, tapered), rise.
7. **Add-ons:** patch / kangaroo / in-seam pockets, waistband with elastic, ruffles, belts (exist).
Where an element is already drafted somewhere (dress engine, trims, construction study) it is wrapped, not rebuilt.

### E2. A garment language the model understands (NGL's lesson, no training)
- Replace the flat enum schema with a **part-by-part** one: garment → bodice, sleeves, neckline/collar, closure, skirt or
  legs, hem, add-ons; each part names one element and a few attributes, each with confidence (D-25).
- Every element gets a short **visual description and how to tell it from its neighbours** ("raglan: the seam runs from
  the underarm to the neck; set-in: the seam circles the shoulder"). The prompt is built from these, so a new element
  teaches the reader itself.
- Ask in **two passes**: the whole photo for the kind and the parts present, then one question per part on a crop
  (sleeve, collar, hem), which small models answer far better than one big question.
- A deterministic parser (zod) turns the answer into `GarmentSpec`; a choice we can't draft falls back to the nearest one
  and is listed for the user.

### E3. More numbers from pixels (still never from the AI)
- Add the garment **mask** (P3, MediaPipe segmenter, owner approved D-34): hem, sleeve end and colours from garment pixels.
- New measures as body positions: neckline depth and width, sleeve width at the bicep, body width at chest / waist / hem
  (→ fit and flare instead of a guess), slit height, crop line.
- Fix the length bias (11 cm): calibrate per rung from renders, as `photo-to-3d.md` §7.4 began.

### E4. Fabric from properties (Image2Garment's lesson)
Ask for knit or woven, weight (light / medium / heavy), drape (stiff / soft / fluid), sheen, stretch and surface (ribbed,
pile, denim twill…); our own table maps them to one of the fifteen fabrics and its Property Editor tuning. Target ≥ 60 %.

### E5. Check by rendering (Dress-1-to-3's lesson, cheaply)
Drape the result, render it from the photo's view on the wearer's figure, compare the silhouette with the photo's mask
(overlap, hem and sleeve lines). If it disagrees, try the next-best choice for the worst part (two or three candidates,
server drape) and keep the closer. Only after E1–E3, since it needs the mask and enough elements to choose between.

### E6. Review with pictures
The review card shows each part as its element's thumbnail with the two runners-up; one click swaps it. Each correction is
also a labelled example for the eval (kept only with the user's consent: OWNER).

## 4. Order
E0 → (E1 + E2 together, element by element: an element counts only when it is drafted, sewn, described and recognised in
the eval) → E3 → E4 → E5 → E6. E4 is independent and small; it can run beside E1 in another session.

## 5. Owner decisions
1. **Hosted readers.** `photo-to-3d.md` rule 4 says free and local only, but Claude is now first and Gemini second: confirm,
   and whether photos may go to them (privacy notice on the photo card).
2. **GarmentCode.** Its code is MIT-licensed (github.com/maria-korosteleva/GarmentCode, checked 2026-12-20). Port its component maths for tops and trousers, or draft
   every element ourselves? The dress engine stays Aldrich-only (SPEC).
3. **First batch** of elements (E1 list above) and the accuracy gates for each.
4. Real-photo eval set: who takes the photos, committed to git or kept outside.

## Sources
GarmentCodeData https://arxiv.org/abs/2405.17609 · ChatGarment https://arxiv.org/abs/2412.17811 · NGL-Prompter
https://arxiv.org/abs/2602.20700 · AIpparel https://arxiv.org/abs/2412.03937 · Sewformer https://arxiv.org/abs/2311.04218 ·
Image2Garment https://arxiv.org/abs/2601.09658 · Dress-1-to-3 https://arxiv.org/abs/2502.03449 · Fashionpedia
https://arxiv.org/abs/2004.12276 (numbers above from search summaries of these papers; check before quoting).
