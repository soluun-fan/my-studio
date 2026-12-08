# Measurements

Source: ALD p.10–15 (size charts), SW p.11–12 (how to measure). All values in cm.

## 1. Drafting measurement set (ALD)

The ALD blocks need exactly these measurements. Use these keys in the measurement schema:

| Key | ALD name | Used by | How to measure (summary) |
|---|---|---|---|
| `bust` | bust | bodice | Fullest part of bust, tape horizontal at back, not tight |
| `waist` | waist | waist shaping, skirt | Tie a cord, let it settle at the narrowest point, measure firmly |
| `hips` | hips | bodice/skirt check | Fullest part of hip, firmly |
| `backWidth` | back width | bodice | Across the back between armhole creases, approx. 10 cm below nape |
| `chest` | chest | bodice front | Across the front between armhole creases above the bust |
| `shoulder` | shoulder | bodice | Neck base to shoulder bone (acromion) |
| `neck` | neck size | bodice | Around the base of the neck, fairly loose |
| `dart` | dart | bodice bust dart width | **Not directly measurable. Derive it** (§3) |
| `topArm` | top arm | sleeve check | Fullest part of upper arm, generous |
| `wrist` | wrist | sleeve | Around the wrist bones, generous |
| `napeToWaist` | nape to waist | bodice | 7th cervical vertebra down to the waist cord |
| `frontShoulderToWaist` | front shoulder to waist | bodice check | Neck-shoulder point over the bust to waist |
| `armscyeDepth` | armscye depth | bodice | **Hard to measure. Derive it** (§3) unless a trained measurer provides it |
| `waistToHip` | waist to hip | bodice, skirt | Waist cord down to the hip line |
| `waistToKnee` | waist to knee | skirt length | |
| `waistToFloor` | waist to floor | skirt length | Without shoes |
| `sleeveLength` | sleeve length | sleeve | Shoulder point over a slightly bent elbow to the wrist |
| `height` | — | stature group, plausibility | Without shoes |

Nice-to-have (stored, not used by ALD blocks in v1): `highHip` (approx. 10 cm below waist, SW: critical for tight skirts), `napeToBustPoint` (SW), `elbow`.

UI rule: show **body measurements** only. `dart` and `armscyeDepth` are derived values shown read-only in Pro mode, with an override field.

## 2. Test fixtures (from ALD size charts)

Use these as golden fixtures. `ALD_12_HS` is the book's own worked example on p.16–19.

`ALD_12_HS` (high-street chart p.12, size 12):
bust 88 · waist 68 · hips 94 · backWidth 34.4 · chest 32.4 · shoulder 12.25 · neck 37 · dart 7 · topArm 28.5 · wrist 16 · napeToWaist 41 · frontShoulderToWaist 41 · armscyeDepth 21 · waistToHip 20.6 · waistToKnee 58.5 · waistToFloor 104 · sleeveLength 58.5

Standard women's chart (p.13), selected sizes for property tests:

| size | bust | waist | hips | backWidth | chest | shoulder | neck | dart | topArm | napeToWaist | frontSh→Waist | armscye | waistToHip | sleeve |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8 | 80 | 64 | 88 | 32.4 | 30 | 11.75 | 35 | 5.8 | 26 | 40.2 | 40.2 | 20.2 | 20 | 57.5 |
| 12 | 88 | 72 | 96 | 34.4 | 32.4 | 12.25 | 37 | 7 | 28.4 | 41 | 41 | 21 | 20.6 | 58.5 |
| 16 | 96 | 80 | 104 | 36.4 | 34.8 | 12.75 | 39 | 8.2 | 30.8 | 41.8 | 42.3 | 21.8 | 21.2 | 59.5 |
| 20 | 104 | 88 | 112 | 38.4 | 37.2 | 13.25 | 41 | 9.4 | 33.2 | 42.6 | 44.1 | 22.6 | 21.8 | 60.25 |
| 24 | 116 | 100 | 122 | 41.2 | 40.8 | 13.9 | 43.8 | 10.6 | 37.2 | 43.4 | 45.9 | 23.8 | 22.4 | 60.75 |

Height adjustments (p.13) for short (152–160 cm) / tall (172–180 cm) women: napeToWaist ∓2, armscyeDepth ∓0.8, sleeveLength ∓2.5, waistToKnee ∓3, waistToFloor ∓5.

## 3. Derived measurements (interim, until ALD ch.13 is available)

ALD p.15 says personal measurements can replace chart values, and ch.13 (p.177–190, not yet read) explains how. Until then:

- `dart`: interpolate from the p.13 chart by bust. In sizes 6–20 it rises 0.6 cm per 4 cm of bust (**0.15 × bust − 6.2**, giving 7.0 at bust 88). Above bust 104, use 0.1 per cm of bust.
- `armscyeDepth`: interpolate by bust (**0.1 × bust + 12.2**, giving 21.0 at bust 88), then apply the height adjustment above.
- Mark both as `source: 'derived'`. Replace with the ALD ch.13 method as soon as those pages are available. **TODO(pattern-maker)**.

## 4. Size group lookup (used by curve guides and sleeve ease)

| group | bust range (cm) |
|---|---|
| `s6_8` | < 82 |
| `s10_14` | 82 – < 94 |
| `s16_20` | 94 – < 107 |
| `s22_26` | ≥ 107 |

**Size-step adjustment** (ALD p.16): when using the standard chart or personal measurements, the front-neck height line gets **+0.5 cm per size above size 14**. Size steps: 4 cm bust up to bust 104, then 6 cm. `extra = 0.5 × steps(bust) above 92`, where steps are counted on that ladder and fractional steps are allowed.

## 5. Plausibility checks (warnings, never blocking)
- waist > bust + 10 · hips < waist · backWidth outside 0.33–0.45 × bust · shoulder outside 10–16
- napeToWaist outside 0.22–0.28 × height · any value differing from the client's previous profile by > 8%
