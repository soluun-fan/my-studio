# Photo → pattern + 3D: build spec (v1, 2026-12-10)

This document says exactly how Uran turns one garment photo into a sewing pattern and a draped 3D garment. It is written for
the people and the AI coding agents who will build it. Read all of it before writing code.

**Words used as rules.** MUST / MUST NOT are rules. SHOULD is the default; do something else only for a stated reason.
**VERIFY** marks a fact this document could not check (a third-party name, a licence, a definition in our own drafting
code): check it in the source before relying on it, and write what you found next to the code. **OWNER** marks a decision
only the project owner makes: stop and ask, do not decide it yourself.

**If this document disagrees with `CLAUDE.md` or `docs/SPEC.md`, those win: stop and ask the owner.** If this document
disagrees with the code, the code is the truth about what exists today; this document is the truth about what to build.

---

## 1. The idea in one paragraph

Nothing in Uran guesses 3D shapes or pattern pieces. A photo is **read** (what kind of garment, which style options, what
cloth) and **measured** (where the hem and the sleeve end sit on the wearer's body). Both results become an ordinary
`GarmentSpec` plus a `PhotoLook` (cloth, print, colours). The existing drafting engines draw the pattern from that spec,
and the existing 3D pipeline sews that same pattern onto the mannequin. Because the 3D garment is the sewn pattern, the
pattern and the 3D always agree, and every result can be cut and sewn.

```
photo (browser)
  ├─ A. read      : local vision model (Ollama, server)  → kind, fit, neckline, named lengths, fabric, print, box, view
  ├─ B. pose      : pose model (browser)                 → shoulders, elbows, wrists, hips, knees, ankles (image coordinates)
  ├─ C. mask      : clothes segmenter (browser)          → which pixels are the garment, which are bare arm
  ├─ D. measure   : our pure functions (browser)         → hem and sleeve end as positions ON THE BODY (no cm yet)
  ├─ E. colours   : our pure functions (browser)         → plain / ground / figure colours from garment pixels only
  └─ F. fuse      : our pure function                    → one PhotoReading with a value, confidence and source per field
studio link (/studio?…)
  ├─ G. to cm     : our pure function (server, page.tsx) → body positions × the wearer's own mannequin = centimetres
  ├─ H. review    : studio panel                         → the user sees each field, confirms guesses, edits anything
  └─ existing     : draftPattern → designGarment → cutGarment → … → settleGarment → drapedParts   (unchanged)
```

Every stage after A is optional. If one fails, the chain falls back (section 9) and the studio still opens.

---

## 2. What already exists (do not rebuild it)

| Piece | File | What it does today |
| --- | --- | --- |
| Home photo card | `src/app/(main)/(home)/_features/usePhotoToPattern.ts` | Sends the photo, gets a reading, measures colours, keeps the photo, opens the studio link |
| Photo upload + downscale | `src/lib/photo/usePhotoFile.ts`, `downscaleImage.ts` | Long edge 1568 px (`AI_SETTINGS.photoLongEdgePx`) |
| API route | `src/app/api/analyse-tee-photo/route.ts` | `POST` multipart `photo` → `{ reading }`; errors via `aiErrorResponse` |
| Model call | `src/lib/ai/analyseTeePhoto.ts`, `readWithOllama.ts` | Ollama `qwen3-vl:4b-instruct` by default, JSON schema forced, temperature 0. Claude only if a key is set (optional extra, never the main path) |
| Reading schema | `src/lib/ai/schema/teePhotoReadingSchema.ts`, `readingField.ts` | `garment`, `fit`, `neckline`, `sleeve`, `bodyLength`, `lengthClass`, `fabric`, `print`, `garmentBox`; each field `{ value, confidence: high/medium/low, source: detected/guessed }` |
| Prompt | `src/lib/ai/teePhotoPrompt.ts` | Defines every allowed value in words |
| Named lengths → cm | `src/lib/pattern/readingToSpec.ts`, `kindPhotoLengths.ts`, `teePhotoLengths.ts` | Fixed cm per named length, e.g. dress `medium` = 105 cm |
| Colours | `src/lib/photo/photoColours.ts`, `garmentColours.ts` | Median and 2-means over pixels inside the box, 20 % margin |
| Look | `src/lib/cloth/readingToLook.ts`, `src/types/fabric.ts` (`PhotoLook`) | Fabric, print, colours for the 3D |
| Studio link | `src/lib/pattern/studioSpecHref.ts` → `studio/_features/readSpecParams.ts`, `readLookParams.ts` | `?garment=&fit=&neckline=&sleeve=&length=&fabric=&print=&hex=&printHex=&photo=1` |
| Photo beside the studio | `src/lib/photo/keepStudioPhoto.ts`, `studio/_features/useStudioPhoto.ts`, `_components/PhotoReference.tsx` | Photo kept in `sessionStorage`, shown bottom-left |
| Body landmarks | `src/types/body.ts` `BodyLandmarks` | `floorY, armpitY, bustY, waistY, hipY` (m) on the wearer's fitted body |
| Arm joints | `src/types/garment3d.ts` `ArmRig` | `joint` (inside the shoulder), `elbow`, `wrist`, `hand` (m) |
| Joint heights | `src/lib/body/jointHeight.ts` | Height of a skeleton joint by marker name, e.g. `"joint-l-knee"`, `"joint-l-upper-leg"` |
| Mannequin on the server | `studio/_features/getMannequin.ts` | Builds or reuses the wearer's mannequin; returns its mesh as JSON, or null when busy |

What is missing: the photo's **lengths are named, not measured** (a knee-length dress and a calf-length dress both become
105 cm); the deel cannot be read; the box, not the garment's own pixels, decides colours; nothing tells the user how
sure the reading is.

---

### 2a. Studio: try-on before the pattern (built 2026-12-14, D-42)

In the studio (Describe tab → "From a photo") a photo goes through a virtual try-on before any pattern is drafted:

```
photo → /api/analyse-tee-photo (first reading) → draft + sew + drape on the model, photo's cloth and colours  [pattern held]
      → picture of the finished drape (GarmentViewer `shot`) → /api/check-tee-try-on (photo + worn picture + first reading)
      → corrected reading → readingToSpec → pattern drafted and shown, model re-draped in the corrected garment
```

Files: `studio/_features/usePhotoTryOn.ts` (the steps), `tryOnChanges.ts`, `_components/PhotoTryOn.tsx`, `TryOnSteps.tsx`,
`PatternHold.tsx`; server `src/lib/ai/checkTryOn.ts`, `tryOnPrompt.ts`, `readGarment.ts` (provider choice, many images).
The check answers in `teePhotoReadingSchema`, so it obeys rule 1 below like the first reading. Tests: `tests/ai/tryOn.test.ts`.

## 3. Rules that are never broken

1. **The AI never outputs numbers that become geometry.** The vision model chooses from enums and gives one box. Every
   centimetre comes from our own deterministic code (stage D and G) or from the user.
2. **No image-to-3D models.** Do not use TripoSR, Hunyuan3D, InstantMesh, SMPL-fitting garment reconstructors or anything
   that outputs a mesh. Their meshes have no pattern, cannot be sewn and would disagree with the 2D pattern.
3. **The 3D comes only from sewing the drafted pattern** through the existing pipeline. This feature MUST NOT change the
   solver, the mannequin shape, fabrics or lighting. If it seems to need that, stop and ask the owner.
4. **Free and local only.** No paid APIs on the main path. The vision model runs in Ollama; pose and segmentation run
   in the user's browser. Downloading model weights is allowed; sending the user's photo to a third party is not.
5. **The photo stays private.** It goes from the browser to our own `/api/analyse-tee-photo` route and from there to our
   own Ollama, nowhere else. Never log it, never store it on the server, never put it in a URL. In the browser only
   `sessionStorage` (as today).
6. **Every stage can fail without breaking the flow** (section 9). The studio always opens.
7. **Team rules hold:** one runtime export per file, at most 150 lines, no `any`, no barrel files, no new lint
   exemptions, zod on every input that crosses a boundary (API body, URL params, storage), friendly translated errors
   (never raw ones), every UI string in `src/lib/i18n/mn/` **and** `src/lib/i18n/en/`, no `console.log` left behind.
8. **Do not weaken any test**, `tests/drape/scorecard.test.ts` above all.
9. **Calibrate, don't tune by eye.** Every threshold in this document marked `CALIBRATE` is set from the eval set
   (section 11) or from our own renders (section 7.4), and the file that holds it says how it was obtained.

---

## 4. Words

| Word | Meaning |
| --- | --- |
| **reading** | What stage A returns: enum choices with confidence and source. |
| **pose** | 33 body points from the pose model, in image coordinates. Only 12 are used (section 6.1). |
| **mask** | One label per pixel from the segmenter: garment, bare arm, background, etc. |
| **ladder** | The heights of the same body joints in two worlds: in the photo (pixels) and on the wearer's mannequin (metres). |
| **body position** | A place on the body given without units: "on the shoulder→hip-joint rung, 0.82 of the way down". |
| **arm share** | How far along the arm (shoulder joint → elbow → wrist) the sleeve reaches, 0 … 1. |
| **spec** | `GarmentSpec` (`src/types/pattern.ts`): kind, measurements in cm, style. The only thing the engines draft from. |
| **look** | `PhotoLook` (`src/types/fabric.ts`): fabric id, print, colours. Only changes how the 3D looks. |
| **confidence** | `high` / `medium` / `low` (decision D-25: three levels, not a number). |
| **source** | `detected` (seen), `guessed` (not visible or not applicable), and, new in this spec, `measured` (from pixels by stage D), `user` (changed by the user), `default`. |

---

## 5. Stage A: read (vision model)

**Where:** server, `src/lib/ai/`. **Model:** Ollama, `OLLAMA_VISION_MODEL`, default `qwen3-vl:4b-instruct`. Keep
`temperature: 0`, keep the schema passed as `format`, keep one retry at most (SPEC §9.1).

### 5.1 Schema changes (`teePhotoReadingSchema.ts`)

Keep every existing field. Change or add exactly these:

```ts
garment: z.enum(["tee", "dress", "skirt", "pants", "deel", "other"]),           // + "deel"
view: readingField(z.enum(["front", "back", "side", "flat_lay", "hanger"])),     // how the garment is shown
isWorn: z.boolean(),                                                            // a person is wearing it
details: z.array(z.enum(UNDRAFTED_DETAILS)).max(6),                             // seen but not drafted, for a notice only
```

`UNDRAFTED_DETAILS` is a new `as const` list in its own file (`src/lib/ai/undraftedDetails.ts`):
`["hood", "collar", "buttons", "zip", "pockets", "cuffs", "pleats", "ruffles", "wrap", "sleeveless", "asymmetric", "belt"]`.

- `details` MUST NOT change the spec. It only feeds the notice "Uran does not draft a hood yet; it is left out".
- A field added to the schema MUST have a consumer (fusion, notice or review panel) in the same change. Do not add
  fields "for later".
- When an engine learns a new option (for example a collar), add it to the schema then, together with its prompt
  definition, its fusion rule and an eval label.

### 5.2 Prompt changes (`teePhotoPrompt.ts`)

Add one bullet per new field, in the same style as the existing ones:

- `deel`: "the Mongolian deel: a long robe that closes over the right side of the chest (the enger), usually with a
  standing collar and long sleeves, often worn with a sash." Put it before `other`, and remove "coats" from `other`'s
  examples only if the deel is meant (keep "coats" for western coats).
- `view`, `isWorn`, `details`: define every value in one short phrase.
- Keep the prompt short: a 4B model loses accuracy as the prompt grows. Measure accuracy on the eval set before and
  after any prompt change, and keep the change only if no field gets worse by more than 3 points (SPEC §9.1).

### 5.3 Types

`TeePhotoReading` (`src/types/ai.ts`) stays `z.infer` of the schema. Do not rename files in the same change as the
feature work; a rename is its own commit.

---

## 6. Stages B–E: pose, mask, measure, colours (browser)

These run in the browser after the user picks a photo, in parallel with stage A (start them when the photo is chosen,
not when "submit" is pressed, so the time overlaps).

### 6.1 Stage B: pose

- **Library:** `@mediapipe/tasks-vision`, `PoseLandmarker`, `runningMode: "IMAGE"`, `numPoses: 1`. Licence Apache-2.0
  (VERIFY the version you install). Model file: `pose_landmarker_full.task` (VERIFY size and URL on the MediaPipe
  models page; try `lite` if `full` is over budget, section 10). Adding the dependency is **OWNER**.
- **Loading:** one lazy singleton (`loadPoseLandmarker.ts`), created on first use, never at page load.
- **Points used** (MediaPipe Pose indices; "left" is the person's left, which is the image's right in a front view):
  11 left shoulder, 12 right shoulder, 13 left elbow, 14 right elbow, 15 left wrist, 16 right wrist, 23 left hip,
  24 right hip, 25 left knee, 26 right knee, 27 left ankle, 28 right ankle. Each has `x, y` in 0…1 of the image and
  `visibility` 0…1.
- **Output type** (`src/types/photo.ts`):

```ts
/** A body point in photo pixels, and how sure the pose model is that it is visible (0…1). */
export type PhotoPoint = { x: number; y: number; visibility: number };
export type PhotoPose = Record<"shoulderL" | "shoulderR" | "elbowL" | "elbowR" | "wristL" | "wristR" | "hipL" | "hipR" | "kneeL" | "kneeR" | "ankleL" | "ankleR", PhotoPoint>;
```

Convert from 0…1 to pixels of the downscaled photo immediately, so every later function works in one unit.

### 6.2 Stage C: garment mask

- **First choice (2026-12-10):** MediaPipe's own `ImageSegmenter` with the `selfie_multiclass_256x256` model, from the same
  `@mediapipe/tasks-vision` package as the pose (no second dependency, Apache-2.0). Its classes (VERIFY in the model card):
  background, hair, body-skin, face-skin, clothes, others. `clothes` vs `body-skin` along the arm is exactly the sleeve end;
  for a single garment (dress, deel) `clothes` is the garment. It does not tell a top from the trousers under it: there the
  hem row comes from the vision model's `garmentBox` limited to the clothes pixels, plus the colour split in `garmentColours`.
- **Only if that is not accurate enough (eval set):** `@huggingface/transformers` with a SegFormer clothes model, e.g.
  `Xenova/segformer_b2_clothes`, which separates upper clothes, skirt, pants and dress (VERIFY it loads; VERIFY the licence
  of the model **and of its training data**: **OWNER**). Keep the same `GarmentMask` type either way.
- **Labels:** read the class names from the model itself at load time (MediaPipe: `getLabels()`; SegFormer: `id2label` in
  its `config.json`). MUST NOT hard-code label numbers from this document.
- **Which labels are "the garment"** (`garmentLabels.ts`, one const):

| kind | garment labels | bare-skin labels used for the sleeve end |
| --- | --- | --- |
| tee | Upper-clothes | Left-arm, Right-arm |
| dress | Dress, plus Upper-clothes + Skirt when both are present (the model often splits dresses) | Left-arm, Right-arm |
| skirt | Skirt | (none) |
| pants | Pants | (none) |
| deel | Dress ∪ Upper-clothes ∪ Skirt (no deel class exists; CALIBRATE on deel photos) | Left-arm, Right-arm |

- **Output type:**

```ts
/** The garment's pixels in the downscaled photo: 1 = garment, 2 = bare arm, 0 = anything else. Row by row. */
export type GarmentMask = { width: number; height: number; pixels: Uint8Array };
```

- **Clean-up:** keep only the largest connected garment region that overlaps the vision model's `garmentBox` (this drops
  a second person's shirt or a bag). Fill holes smaller than 0.5 % of the region (a logo misread as background).

### 6.3 Stage D: measure (pure functions, no React, no model)

All functions here take `PhotoPose` and/or `GarmentMask` and return plain numbers. They MUST be deterministic and
covered by unit tests (section 12). They MUST NOT return centimetres: they return **body positions**.

**D1. Can we measure? (`photoQuality.ts`)** Returns `{ canMeasureLength: boolean; canMeasureSleeve: boolean; reason?: QualityReason }`.
Length can be measured only when all hold:
1. `reading.isWorn` is true and `reading.view.value` is `"front"` or `"back"`.
2. Shoulders and hips have visibility ≥ 0.5 (CALIBRATE).
3. The rung the hem falls on has both of its ends visible ≥ 0.5 (for a hem below the knee, the knees and ankles).
4. The body is upright: the line from mid-shoulder to mid-hip leans ≤ 12° from the image's vertical (CALIBRATE).
5. The body faces the camera: shoulder width ÷ (mid-shoulder to mid-hip distance) ≥ 0.45 (CALIBRATE; a side view makes
   the shoulders look narrow).
6. The garment's lowest row is not the image's last row (a hem cut off by the frame cannot be measured).

Sleeve: the same conditions on the arm's points (shoulder, elbow, wrist ≥ 0.5) for at least one arm, and the arm not
crossing the torso (the wrist is outside the torso polygon shoulderL–shoulderR–hipR–hipL).

**D2. The photo's ladder (`photoLadder.ts`).** Rungs, top to bottom, each the mean `y` of the two sides:
`shoulder` (11, 12), `hipJoint` (23, 24), `knee` (25, 26), `ankle` (27, 28). If one side is invisible (< 0.5) use the
other side alone. A rung that is not visible on either side is left out. Rungs MUST be strictly increasing in `y`; if
not, the pose is broken: `canMeasureLength = false`.

**D3. Hem row (`hemRow.ts`).** For every column `x` of the garment's horizontal extent at its widest row, take the
lowest garment pixel. Keep the columns in the middle 60 % of that extent (side slits, curved hems and hands at the side
are ignored). The hem row is the **median** of those lowest pixels. Return null if fewer than 10 columns remain.

**D4. Hem as a body position (`hemOnLadder.ts`).** Find the rung pair `[upper, lower]` with
`upper.y ≤ hemRow ≤ lower.y` and return `{ rung: upper.name, share: (hemRow − upper.y) / (lower.y − upper.y) }`.
- Hem above the shoulder rung: impossible for these garments, `null`.
- Hem below the ankle rung: return `{ rung: "ankle", share: 1, isFloor: true }` (a floor-length garment).
- Hem below the last *visible* rung but above the image bottom: `null` (do not extrapolate).

**D5. Sleeve reach (`sleeveReach.ts`).** For each measurable arm, the arm line is shoulder → elbow → wrist. Walk along
it from the shoulder in steps of 1 % of its length. At each step take the segment through that point, perpendicular to
the arm, of half-length 0.25 × |shoulder–elbow| (CALIBRATE). Count garment pixels (1) and bare-arm pixels (2) on it.
The sleeve continues while garment pixels are ≥ 30 % of the segment (CALIBRATE). The reach is the last step that
continues, as a share 0…1 of the arm line's length. If both arms are measurable, use the mean; if the two differ by more
than 0.15, the confidence becomes `medium`. A reach under 0.05 means the photo shows no sleeve: report
`details: ["sleeveless"]` and leave the sleeve unmeasured (no engine drafts sleeveless tees).

**D6. Width ratio for fit (`chestWidthRatio.ts`, phase 4).** Garment width at the row 30 % of the way from the shoulder
rung to the hip-joint rung, divided by the distance between the two shoulder points. Used only as a check on the vision
model's `fit` (section 7.4); it never sets fit on its own until calibrated.

**Output of stage D:**

```ts
export type HemPosition = { rung: "shoulder" | "hipJoint" | "knee" | "ankle"; share: number; isFloor?: true };
export type PhotoMeasures = { hem: HemPosition | null; sleeveReach: number | null; chestWidthRatio: number | null; quality: QualityReason | null };
```

### 6.4 Stage E: colours

`photoColours` keeps its contract but samples **mask pixels with value 1** when a mask exists, instead of the box with
a 20 % margin. Without a mask it behaves exactly as today. The 2-means and median code in `garmentColours.ts` does not
change.

---

## 7. Stage F and G: fuse, then turn body positions into centimetres

### 7.1 Fusion (`fusePhotoReading.ts`, pure)

Input: the reading (A), the measures (D). Output: `PhotoReading` (what the review panel shows and the link carries):

| Field | Measured available | Otherwise |
| --- | --- | --- |
| kind | (never measured) | reading `garment`; `"other"` → closest tee, as today |
| fit | reading `fit`; in phase 4, if `chestWidthRatio` disagrees with it by a whole class, confidence → `low` | reading `fit` |
| neckline | (never measured) | reading `neckline` (tee, dress only) |
| length | `hem` body position, source `measured`, confidence `high` (or `medium` if any D1 visibility was < 0.7) | named length from the reading (`bodyLength` for a tee, `lengthClass` otherwise), as today |
| sleeve | `sleeveReach` arm share, source `measured` | named sleeve from the reading (tee only) |
| fabric, print | (never measured) | reading |
| colours | mask pixels (E) | box pixels (E) |

Rules: a measured value always wins over a named one; neither ever overrides a value the user typed. When the reading's
named length and the measured one disagree by more than one class (for example "short" vs a hem below the knee), keep
the measured one but set confidence `medium` and show both in the review panel.

### 7.2 Carrying it to the studio

`studioSpecHref` gains three optional params, read back by `readSpecParams` with zod:

| Param | Values | Meaning |
| --- | --- | --- |
| `hemRung` | `shoulder` · `hipJoint` · `knee` · `ankle` | rung the hem falls on |
| `hemShare` | number 0…1 (3 decimals) | share of the way to the next rung |
| `sleeveShare` | number 0…1 (3 decimals) | arm share |
| `wearer` | `woman` · `man` | from `readBodyProfile()` on the home page, so the server builds the right mannequin |

The named `length` and `sleeve` params stay in the link as the fallback. Add `deel` to the `garment` param's enum (today
`readSpecParams` uses `GARMENT_KINDS`, which has no deel; use `STUDIO_GARMENTS`).

### 7.3 Stage G: centimetres from the wearer's own body (`measuresToSpec.ts`, server, in studio `page.tsx`)

1. Fit the wearer's body with `fitFigure(measurements, gender)` (`src/lib/mannequin/fitFigure.ts`): the same fitted body
   the mannequin is built from, already standing in the studio's frame. It takes 0.2–0.4 s (measured 2026-12-10), so it
   runs only for links that carry a measured hem. If it throws, keep the named lengths and show no error.
2. The body's ladder in metres, from `FittedBody.joint(bone)` (VERIFIED 2026-12-10 in `public/body/female.bin`): `shoulder`
   = `upperarm_l`/`_r` (marker `joint-l-shoulder`), `hipJoint` = `thigh_l`/`_r` (`joint-l-upper-leg`), `knee` = `calf_l`/`_r`
   (`joint-l-knee`), `ankle` = `foot_l`/`_r` (`joint-l-ankle`); the mean `y` of both sides. For the default 170 cm woman:
   1.365, 0.887, 0.474, 0.073 m. No mannequin or `BodyLandmarks` change is needed, so the drape cannot move.
3. Hem height (m) = `upper + share × (lower − upper)` on the mannequin's ladder; floor-length = `landmarks.floorY + 0.01`.
4. Turn the hem height into the spec's `length`, **using the same reference point the drafting code uses for that
   garment** (VERIFY each one in the drafting code and cite it in a comment):
   - tee, dress: measured down from the neck point. `fitFigure` puts the neck point at `VIEWER.neckY` and the 3D hangs
     them from there (VERIFIED), so `length = (VIEWER.neckY − hemY) × 100`.
   - skirt, pants: `calcSkirtBlock`/`calcPantsBlock` cut the panel `length − WAISTBAND_FINISHED_CM` long and
     `skirtDesign` hangs it from `landmarks.waistY − band/2` (VERIFIED), so the length is measured from the top of the
     band: `length = (landmarks.waistY + WAISTBAND_FINISHED_CM / 200 − hemY) × 100`. Trousers whose rise puts the seam
     lower (`pantsDesign`'s `Math.min`) come out up to a couple of cm long: acceptable until the eval set says otherwise.
   - deel: `docs/drafting/deel.md` §1 measures from the back neck point; `deelDesign` hangs the deel from `VIEWER.neckY`,
     so use the tee rule (a back neck point lies within about 2 cm of it; VERIFY on a draped deel).
5. Sleeve: `sleeve = sleeveShare × (|joint − elbow| + |elbow − wrist|) × 100`, then **match the drafting definition**:
   the tee's `draftSleeve` takes `measurements.sleeve − block.dropShoulder`, i.e. it is measured from the shoulder point;
   the deel's is from the neck–shoulder point (`deel.md` §1 row 2). VERIFY the offset between `ArmRig.joint` and each
   reference point and add it, with a comment citing where it came from.
6. Round to 0.5 cm. Clamp to `KIND_MEASUREMENT_FIELDS[kind]`. If clamped, confidence → `medium` and the review panel
   says "outside the range Uran drafts; set to the nearest".
7. Chest, waist and hip are **never** taken from the photo. They are the wearer's.
8. Deel: start from `DEEL_DEMO_INPUT`, replace `measurements.length` and `measurements.sleeve` with the measured values,
   `bust` with the spec's `chest`, `hip` with the spec's `hip`. Every other deel option keeps its default.

### 7.4 Closing the loop with our own renders (phase 4)

The thresholds in D5/D6 and the class borders for `chestWidthRatio` are set by measuring **our own drapes** the same way
as photos: render the front view of each garment kind × fit × length on both wearers (the `npm run shots` setup can
save them), run stages B–D on the screenshots, and:
- check that the measured length and sleeve come back within ±2 cm of the spec that was draped (if not, stage D or G is
  wrong: fix it, do not adjust the numbers to fit);
- set the fit class borders at the midpoints between the median `chestWidthRatio` of slim/regular and regular/oversized.
Write the measured values and the date in the file that holds the constants.

---

## 8. Stage H: review panel in the studio

When the studio opens from a photo (`photo=1`), a **Photo reading** section appears in the Style panel, above the
current controls. It is a new component `PhotoReadingPanel.tsx` (UI only) with its logic in `usePhotoReading.ts`.

- One row per field: label, the chosen value (as the same control the studio already has for it), and a confidence
  mark: ● high, ◐ medium, ○ guessed. Measured lengths show "measured from the photo"; named ones show "estimated".
- Rows with `low` confidence or source `guessed` are highlighted and have a **Looks right** button. The panel shows
  "N items to check" until each is confirmed or changed. It never blocks the studio.
- Changing a value updates the spec and the drape exactly as the existing controls do; its source becomes `user`.
- `details` from stage A appear as one line: "Seen but not drafted yet: hood, pockets."
- The reading travels with the photo in `sessionStorage` (`uran.studioPhotoReading`, zod-checked on read) so the panel
  can show sources and confidences; the spec itself still comes from the link.

Strings (add to both dictionaries, under `photoText`; a Mongolian speaker on the team MUST review the mn text):

| key | en | mn |
| --- | --- | --- |
| `review.title` | Photo reading | Зургаас уншсан нь |
| `review.measured` | Measured from the photo | Зургаас хэмжсэн |
| `review.estimated` | Estimated from the garment type | Хувцасны төрлөөр тооцоолсон |
| `review.guessed` | Not visible, guessed | Харагдахгүй, таамагласан |
| `review.toCheck` | {count} items to check | Шалгах {count} зүйл байна |
| `review.confirm` | Looks right | Зөв байна |
| `review.clamped` | Outside the range Uran drafts; set to the nearest | Uran-ы зурах хязгаараас гарсан тул хамгийн ойрын утгыг авлаа |
| `review.undrafted` | Seen but not drafted yet: {details} | Харагдсан ч одоогоор зурагдахгүй: {details} |
| `review.noPerson` | Nobody is wearing it, so lengths are estimated | Хүн өмсөөгүй тул уртыг тооцоолж гаргалаа |
| `review.poorPose` | Stand straight, facing the camera, for measured lengths | Уртыг хэмжүүлэхийн тулд камер луу эгц харж зогсоно уу |

Each `details` value also needs a translated word in both languages.

---

## 9. Failure and fallback (each row is tested)

| What fails | What happens | What the user sees |
| --- | --- | --- |
| Ollama not running / model missing | as today: `not_configured` | the existing friendly message |
| Reading fails schema | one retry; then `unreadable` | existing message |
| Pose model fails to load or finds no person | `PhotoMeasures` all null | named lengths, `review.noPerson` |
| D1 quality fails | the failing measure is null | named length for it, `review.poorPose` |
| Segmenter fails or licence not approved | mask null: hem row from `garmentBox.bottom`, no sleeve reach, colours from box | named sleeve; `measured` length only if pose is good |
| Mannequin busy in stage G | keep named lengths | `review.estimated` |
| `garment: "other"` | as today: link to the closest tee | existing message |

---

## 10. Budgets

| Item | Budget | How to check |
| --- | --- | --- |
| Vision reading (M4, 16 GB) | ≤ 20 s for a 1568 px photo | time it on 10 eval photos; report the median |
| Pose (after load) | ≤ 300 ms | `performance.now()` around `detect` |
| Segmentation (after load) | ≤ 3 s | same |
| Model downloads, first use | ≤ 60 MB total; cached by the browser afterwards | network panel |
| Main thread | never blocked > 100 ms | run B and C in a Web Worker (`photoWorker.ts`) |
| Extra server work | stage G only: one cached mannequin per wearer | none new |

Models are loaded only after the user picks a photo, never on page load.

---

## 11. Eval set and accuracy gates

- **Folder:** `evals/photos/<id>.jpg` + `<id>.json`. Only photos the team took or has written permission to use;
  people in them must have agreed. Record the permission in `evals/photos/SOURCES.md`. No scraped photos. OWNER
  decides whether the folder is committed or kept outside git.
- **Label file:**

```json
{ "garment": "dress", "view": "front", "isWorn": true, "fit": "regular", "neckline": "crew", "fabric": "poplin", "print": "plain",
  "lengthCm": 104, "sleeveCm": null, "wearer": "woman", "wearerHeightCm": 165, "chestCm": 90, "waistCm": 74, "hipCm": 98 }
```

  `lengthCm` and `sleeveCm` are measured **on the real garment with a tape**, by the definitions in 7.3 step 4–5.
- **Size:** at least 12 photos per kind (tee, dress, skirt, pants, deel): 60, of which at least 40 worn front views,
  10 flat lays or hangers, 10 hard cases (side view, arms crossed, busy background).
- **Runner:** `scripts/evals/photoEval.mjs`, Playwright like `scripts/shots/studioShots.mjs`: for each photo it uploads
  it on the home page, waits for the studio, and reads the resulting link's params. It writes
  `evals/results/<date>.json` and prints a table. This tests the real app end to end; do not add a hidden route for it.
- **Metrics:** per-field accuracy for enums; mean absolute error (cm) for length and sleeve, split by measured vs
  estimated; how often each fallback happened.
- **Gates (OWNER sets the final numbers; these are the proposal):** kind ≥ 90 %, neckline ≥ 85 %, fit ≥ 70 %,
  fabric ≥ 60 %; measured length MAE ≤ 4 cm and sleeve MAE ≤ 4 cm on worn front views; no field worse than the last
  recorded run by more than 3 points (SPEC §9.1). The first run of today's code is the baseline: record it before
  changing anything.

---

## 12. Tests (Vitest, `tests/photo/`)

All stage D, F and G functions get unit tests with **synthetic** inputs (rectangles drawn into a `GarmentMask`, a pose
typed by hand). No model runs in unit tests.

| Test | What it proves |
| --- | --- |
| `hemRow` on a rectangle | returns the rectangle's bottom row; ignores a single stray pixel below it |
| `hemRow` with a curved hem | returns the median of the middle 60 % |
| `hemOnLadder` | a hem exactly on the knee rung gives `{ rung: "hipJoint", share: 1 }` or `{ rung: "knee", share: 0 }` consistently (pick one and test it) |
| property: scale | scaling photo, mask and pose by 2 gives the same body position |
| property: shift | moving everything by any offset gives the same body position |
| property: mirror | flipping left–right gives the same hem and sleeve reach |
| property: order | a lower hem never gives a shorter `length` after stage G |
| `sleeveReach` | an arm fully covered to the elbow returns ≈ the elbow's share (±0.02) |
| `photoQuality` | each of the six length conditions, alone, turns measuring off |
| `fusePhotoReading` | measured beats named; user beats both; disagreement lowers confidence |
| `measuresToSpec` | with a fixed mannequin ladder: known shares give known cm; clamping marks `medium`; chest/waist/hip unchanged |
| link round trip | `studioSpecHref` → `readSpecParams` returns the same spec, deel included; bad params return undefined |
| schema | the extended schema accepts a valid answer and rejects `garment: "jacket"` |

Plus, when `BodyLandmarks` gains `kneeY`/`ankleY`: `npm test` (drape scorecard included) and `npm run shots` before and
after, with every image looked at, showing nothing moved.

---

## 13. Files

One export per file, at most 150 lines each. Names are fixed by this table; if one turns out to need two exports,
split it into two files and update this table in the same change.

| File | Export | Runs |
| --- | --- | --- |
| `src/types/photo.ts` | types only: `PhotoPoint`, `PhotoPose`, `GarmentMask`, `HemPosition`, `PhotoMeasures`, `QualityReason`, `PhotoReading` | — |
| `src/lib/ai/undraftedDetails.ts` | `UNDRAFTED_DETAILS` | both |
| `src/lib/photo/loadPoseLandmarker.ts` | `loadPoseLandmarker` (lazy singleton) | worker |
| `src/lib/photo/detectPose.ts` | `detectPose(image) → PhotoPose \| null` | worker |
| `src/lib/photo/loadClothesSegmenter.ts` | `loadClothesSegmenter` | worker |
| `src/lib/photo/segmentGarment.ts` | `segmentGarment(image, kind, box) → GarmentMask \| null` | worker |
| `src/lib/photo/garmentLabels.ts` | `GARMENT_LABELS` | worker |
| `src/lib/photo/photoWorker.ts` | the worker's message handler | worker |
| `src/lib/photo/requestPhotoMeasures.ts` | `requestPhotoMeasures(blob, reading) → Promise<PhotoMeasures>` (talks to the worker, like `requestFabric.ts`) | browser |
| `src/lib/photo/photoQuality.ts` | `photoQuality` | pure |
| `src/lib/photo/photoLadder.ts` | `photoLadder` | pure |
| `src/lib/photo/hemRow.ts` | `hemRow` | pure |
| `src/lib/photo/hemOnLadder.ts` | `hemOnLadder` | pure |
| `src/lib/photo/sleeveReach.ts` | `sleeveReach` | pure |
| `src/lib/photo/chestWidthRatio.ts` | `chestWidthRatio` (phase 4) | pure |
| `src/lib/photo/fusePhotoReading.ts` | `fusePhotoReading` | pure |
| `src/lib/pattern/measuresToSpec.ts` | `measuresToSpec(spec, measures, mannequinLadder) → { spec, notes }` | pure |
| `src/lib/body/` (existing file that computes landmarks) | add `kneeY`, `ankleY` | server |
| `src/app/(main)/studio/_features/mannequinLadder.ts` | `mannequinLadder(mesh) → ladder in m` | server |
| `src/app/(main)/studio/_features/usePhotoReading.ts` | hook for the review panel | browser |
| `src/app/(main)/studio/_components/PhotoReadingPanel.tsx` | the review panel | browser |
| changed: `teePhotoReadingSchema.ts`, `teePhotoPrompt.ts`, `readingToSpec.ts`, `photoColours.ts`, `studioSpecHref.ts`, `readSpecParams.ts`, `usePhotoToPattern.ts`, studio `page.tsx`, `photoText` (mn + en) | | |

---

## 14. Phases (build in order; each ends with tests green, lint, typecheck, build, and a short demo)

**P0: baseline (no behaviour change).** Eval set (at least the 40 worn front views) and runner. Record today's
accuracy. Add `kneeY`/`ankleY` to `BodyLandmarks` with shots proving nothing moved.
*Done when:* `evals/results/<date>.json` exists for today's code.

**P1: deel + schema.** `deel`, `view`, `isWorn`, `details` in schema and prompt; deel through `readingToSpec`, the link
and `readSpecParams`; the undrafted-details notice.
*Done when:* deel photos open the deel studio; no field's accuracy fell more than 3 points.

**P2: measured length from pose.** Stage B in a worker, D1–D4, stage G, link params. ~~The hem row comes from
`garmentBox.bottom` in this phase (no segmenter yet).~~ **Changed 2026-12-11:** the 4B model's box is not good enough to
measure from: the same tee render gave a box bottom of 960/1000 as PNG and 487/1000 as the browser's JPEG (true hem ≈ 885).
The hem row is now followed from the garment's own colour (`scanHemY`: sample the torso below the bust, follow rows between
the hip joints down until they stop matching in chromaticity); the box is only the fallback, for prints. Knees and ankles
up to 5 % of the photo's height below the frame still count as rungs (the tee render's knee was 2.5 % out).
*Measured 2026-12-11:* the 70 cm jersey tee render opens the studio at 75.5 cm (hip + 0.47 of the way to the knee). The
gap is calibration, not the scan: MediaPipe's shoulder and hip points are not the rig's joints (shoulder→hip vs hip→knee is
1.39 in the render, 1.16 on the rig). Next step (7.4): a full-length front render of the bare figure, MediaPipe run on it,
and each rung's figure height taken from where MediaPipe puts it, not from the bone heads.
*Done when:* measured length MAE ≤ 6 cm on worn front views, and every fallback row in section 9 that applies is tested.

**Done 2026-12-11 (P2–P4 in one pass).** What was built differs from the plan below where measuring showed it should:
- *Calibration (7.4):* the bare figure rendered orthographically and read by MediaPipe: shoulder, hip and knee land within
  1–2 cm of the skeleton's joints (both genders, three sizes); MediaPipe's ankle is 5–6 cm above the rig's. A joint outside
  the frame is MediaPipe's guess and is not used (a knee 3 % below the frame was 9 % of the photo out); below the last joint
  in frame `hemOnLadder` takes one more span from the figure's proportions.
- *Hem (D3) and sleeve (D5) without a mask:* the garment's colour is sampled on the torso (`garmentSwatch`); the hem is the
  first sharp step in the rows' colour below the torso under which the rows are not that colour (`scanHemY`); the sleeve
  end is where the arm, from the shoulder joint through the elbow, turns nearer the bare forearm's colour than the
  garment's (`scanSleeveEnd`; a forearm of the garment's colour is a long sleeve). Prints fall back to the AI's box for
  the hem and give no sleeve. The MediaPipe segmenter (D-34) stays the next step if real photos miss the gates.
- *Review (8):* the photo card in the studio lists each choice with its confidence and source; guessed or low ones are
  marked "to check" until confirmed or changed (`PhotoReviewList`, `usePhotoReview`, reading in `uran.studioPhotoReading`).
- *Eval (11):* `npm run eval:render` draws ten garments (tee, dress, skirt, trousers) on the woman's body at known lengths;
  `npm run eval:photos` uploads every labelled picture through the home page and writes `evals/results/<date>.json`.
  Results and the remaining bias: see the latest results file.

**P3: mask.** Stage C (after the OWNER approves the model and its licence), hem from the mask (D3), sleeve reach (D5),
colours from mask pixels.
*Done when:* the length and sleeve gates in section 11 pass.

**P4: review panel and calibration.** Section 8 panel; section 7.4 calibration from our renders; `chestWidthRatio`
as a fit check.
*Done when:* every guessed or low field is highlighted and confirmable; all section 11 gates pass.

**P5 (later, needs engine work first):** back photo, deel options (enger, collar) and any new style option, each only
after its drafting exists. Not part of this spec.

---

## 15. Decisions the owner must make before the phase that needs them

1. P0: commit eval photos to git, or keep them outside the repo?
2. P2: add `@mediapipe/tasks-vision` as a dependency? Load model files from Google's CDN or host them ourselves?
3. P3: which clothes segmenter, after checking the licence of the model and of the data it was trained on.
4. P4: final accuracy gates (section 11 lists the proposal).
5. Should measured values ever be applied when the user has already saved a design of their own? (Proposal: a link with
   `?photo=1` wins, as every link already wins over the autosave.)

Record each answer in `docs/decisions.md` as a new D-n entry before building on it.

---

## 16. Mistakes to avoid (each one has happened in similar projects)

- Asking the vision model for centimetres, ratios or coordinates other than `garmentBox`. It will answer confidently and wrongly.
- Converting pixels to centimetres with a fixed "pixels per cm" or the person's height alone. Use the ladder: it
  cancels camera distance, zoom and photo size.
- Measuring the hem at the garment's lowest pixel anywhere (a hand, a bag strap, a side slit wins). Use D3.
- Using a second definition of "length" in this feature. There is one per garment, in the drafting code.
- Changing the drape, mannequin geometry, fabrics or lighting "to match the photo better". Out of scope; ask the owner.
- Running the models on page load, on the main thread, or on the server.
- Letting a failed stage show an error page. Every failure has a fallback (section 9).
- Hard-coding segmenter label numbers, model URLs or versions from this document without checking them.
- Adding a schema field, a string or a threshold without its consumer, its translation or its calibration note.
- Writing a Mongolian string without a Mongolian speaker's review.
