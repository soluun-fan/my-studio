# Bodies and dress forms: how they are made, and what Uran should do

Research note, 2026-12-06. Covers why the current mannequins look alike, how industry dress forms and realistic digital
bodies are built, how men's and women's bodies actually differ, the sizing standards involved, and what to build.
Follows `garment-simulation.md` §4 (avatar) and the roadmap step R3.

## 1. Why our bodies look alike today

The tee studio's mannequin (`bodyProfile.ts`) is a stack of ellipses built from the **garment's own measurements**
(chest, waist, hip) and the no-ease bodice block. Consequences:

- **Same girths for every figure.** Male form, male body, female form and female body all take chest, waist and hip
  from the same three numbers, so they share the same silhouette. Gender only changes a few multipliers
  (`FIGURE` in `constants.ts`): shoulders 6% narrower, neck and arms 10% thinner, a 2.6 cm bust bump, 7 mm pecs, 5–6 mm
  shoulder blades.
- **Same height and proportions.** The neck point is fixed at 1.45 m for everyone; crotch, knee and head heights are
  fixed shares of it. There is no stature, no torso length, no shoulder slope, no pelvis or seat shape.
- **The garment always fits.** Because the body is built from the pattern's numbers, the garment is drafted for exactly
  that body: it can never be shown too tight or too loose.
- **Collision is approximate.** The cloth collides with the ellipses plus separate arm capsules. The armpit, neck base
  and shoulder are where the two meet badly, which is where the drape misbehaves.

## 2. How professional dress forms are made

- **From scan data.** Alvanon builds its AlvaForms from a database of about 300,000 body scans; each scan gives about
  200,000 points from which 55 measurements are taken. Region-specific "standard" forms come from size-study results and
  are sculpted in 3D, then produced physically. Grading between sizes is non-linear (shape changes, not just scale).
- **Construction.** Traditional forms (Wolf, USA) have a layered papier-mâché shell, batting, a cotton knit and a
  hand-sewn linen cover, moulded by hand to set dimensions. Alvanon's studio forms use soft memory foam in stretch
  cotton. Pins go straight in ("fully pinnable").
- **Parts.** Neck plate; shoulder caps or arm plates closing the armholes (padded arms are separate and attach there);
  collapsible shoulders on professional forms so garments go on without stretching; a metal stand; torso, 3/4 or full
  length. Measurement lines are marked on the cover: centre front and back, side seams, princess lines, bust, under-bust,
  waist, high hip and low hip, neckline, shoulder and armhole.
- **Symmetric and firm.** Forms are mirror-symmetric (real bodies are not), and the surface does not compress.
- **Nude or with ease.** Japanese makers sell both: Kiiya's "nude" forms are body size; its "Edu" forms add ease so the
  form itself works as a pattern ruler. The ease that suits a form varies by area (one study: bust 1–7 cm, hips 2–6 cm).
- **Known gaps against real people** (sewists' reports, anecdotal): the bust is moulded high and round as if in a firm
  bra, posture is straighter and shoulders often wider than the wearer's, and lengths (bust height, waist length)
  cannot be adjusted. Matching bust, waist and hip numbers is not enough to match a person's shape.

## 3. How realistic digital bodies are made

- **Scan surveys** (CAESAR, SizeUSA, SizeUK, Size Korea) are registered to one template mesh, and **principal
  component analysis** of those meshes gives a statistical shape space (Allen et al. 2004; Pishchulin et al. 2017).
  SMPL and the MPII shape spaces come from CAESAR fits, and their licences forbid commercial use.
- **Measurements to shape.** Measurements are not independent (raising the bust moves the waist), so a body is fitted
  by optimising shape parameters until measured girths and lengths match (Allen 2004, SHAPY 2022).
- **CLO's avatar editor** works the same way: built on thousands of scans, you enter height and girths, and unset
  measurements follow the most likely shape. CLO warns that forcing many detailed measurements makes the body
  unnatural. Alvanon avatars in CLO and Browzwear are digital twins of their physical forms.
- **What we can use commercially:** MakeHuman / MPFB2 assets (base mesh, shape targets, skeleton and weights) are CC0.
  Anny (NAVER LABS, 2025) is a MakeHuman-based parametric model calibrated on population data; its code is Apache-2.0,
  but its Python install may pull non-commercial assets, so we read the CC0 MakeHuman data directly.

## 4. How men's and women's bodies differ (what the model must reproduce)

| Feature | Women | Men | Source |
|---|---|---|---|
| Shoulder (biacromial) breadth | ≈ 36.6 cm | ≈ 40.9 cm | ANSUR II pilot |
| Waist-to-hip ratio | lower (narrow waist, wide hips, fuller seat) | higher | WHO, body-shape literature |
| Shoulders vs hips | similar widths | shoulders clearly wider | |
| Chest | bust volume ahead of the ribcage; cup = bust − under-bust | flat chest, pectorals | ISO 8559-2 |
| Fat distribution | hips, seat and thighs | abdomen | |
| Shoulder line | more sloped | squarer | tailoring practice |
| Armhole and arm | higher armhole, shorter arm | | women's blocks |
| Trunk + head share of stature | 48.1% | 48.7% | ANSUR II |
| Stature (our base models) | 159 cm | 173 cm | MakeHuman averages |

The CC0 base models already show these differences. Average woman: bust 84.2, waist 65.2, hip 94.7 cm. Average man:
chest 98.3, waist 74.7, hip 94.6 cm. That's a waist-to-hip ratio of 0.69 against 0.79, before any fitting.

## 5. Sizing systems

- **ISO 8559-2 (2017, revised 2025)** designates sizes by **body** measurements, not garment measurements; ease is
  left to the maker. A primary dimension names the size (e.g. bust or chest girth), secondary dimensions may be added.
  "Drop" is chest − waist for men and hip − bust for women; cup size is bust − under-bust. The tables must be bought.
- **ASTM D5585-21** (women, misses 00–20) and **D6240-24a** (men, chest 34–52 short/regular/tall): body measurement
  tables, sold by ASTM. Older D5585 size 8: bust 89.0, waist 68.5 cm.
- **KS K 0050 / 0051** (Korea) classify men into body types BB, B, A, Y by drop. **JIS** names women's sizes by bust,
  height and hip type (e.g. 9AR, used as the standard form in research).
- **Mongolia:** no national clothing size standard (MNS) was found. Mongolian STEPS surveys give height, weight and
  waist only; a 2001 Korean study of Mongolian women (18–39) found four shape factors. Our users need an Asian-leaning
  default body and a size chart we can justify.

## 6. What Uran should build

1. **Body and garment are separate.** The mannequin has its own body measurements (a size from a chart, or custom).
   The garment is drafted for a chosen size plus fit ease and matches the body by default, but either can change:
   then fit checks compare garment to body (ease per zone), and the drape shows pulling or hanging.
2. **Realistic body:** the CC0 MakeHuman body, gender-specific, blended by weight and muscle and height, then fitted
   by its measurement targets until a tape on the mesh reads the entered height, bust/chest, under-bust, waist and hip
   (tolerance 0.5 cm), then shoulder and neck. Measure as ISO 8559-1 does: horizontal girths with the tape spanning
   hollows, on torso points only (arms separated by the skeleton weights).
3. **Professional dress form, derived from the fitted body** the way industry forms come from scans: made symmetric;
   soft tissue smoothed; bust moulded (firm, rounded, cup from bust − under-bust); flat neck plate and arm plates cut at
   the neck base and armhole; torso to below the hip on a stand; linen colour and the standard tape lines. Nude (body
   size) by default; an "ease-added" form only if users ask.
4. **Physics on the real surface:** one signed distance field per body (about 4–5 mm grid) for torso, arms and legs,
   replacing ellipses and capsules; a small skin offset; firm for forms, the same for bodies at first.
5. **Pose:** drape in the relaxed A-pose (the standard in 3D garment tools); other poses later by skinning with the
   CC0 skeleton.

**Open decisions:** which size chart to ship (ISO/EN tables must be bought; KS or JIS may suit Mongolian bodies
better); the default ethnic mix of the base shape (currently an even mix); whether to offer an ease-added form.

## Sources

- [Alvanon AlvaForm Studio (Apparel Resources)](https://apparelresources.com/technology-news/retail-tech/alvanon-launches-alvaform-studio-fashion-fit-tool-dress-form-torso-form/),
  [Alvanon realistic fashion form (California Apparel News, 2012)](https://www.apparelnews.net/news/2012/may/25/alvanon-launches-new-realistic-fashion-form/)
- [Dress form asymmetry and garment fit (ResearchGate)](https://www.researchgate.net/publication/348750100_Dressed_to_the_Form_An_Examination_of_Dress_Form_Asymmetry_and_Its_Relation_to_Garment_Fit)
- [Tour the Wolf dress form factory (Threads)](https://www.threadsmagazine.com/2009/03/11/tour-the-wolf-dress-form-factory),
  [What you get with a professional dress form](https://siemachtsewingblog.com/2023/04/professional-dress-form/),
  [Dress form (Wikipedia)](https://en.wikipedia.org/wiki/Dress_form)
- [Japanese dress forms (Fashion-Incubator)](https://fashion-incubator.com/japanese_dress_forms/),
  [Kiiya Edu 9AR listing](https://au.buynship.com/shopping/marketplaces/mercari/products/m26715979359/),
  [Dress form measurements and ease (ResearchGate)](https://www.researchgate.net/figure/Measurements-of-dress-forms-in-cm_tbl1_309336329)
- [Padding dress forms to your shape (Threads)](https://www.threadsmagazine.com/2015/05/07/pad-a-dress-form-to-your-true-body-shape),
  [Dress form not working for me (PatternReview)](https://sewing.patternreview.com/SewingDiscussions/topic/26536)
- [Allen et al. 2004, exploring the space of human body shapes](https://grail.cs.washington.edu/projects/digital-human/pub/allen04exploring.pdf),
  [Pishchulin et al., statistical shape spaces](https://arxiv.org/pdf/1503.05860),
  [SHAPY, CVPR 2022](https://openaccess.thecvf.com/content/CVPR2022/papers/Choutas_Accurate_3D_Body_Shape_Regression_Using_Metric_and_Semantic_Attributes_CVPR_2022_paper.pdf),
  [MPII Human Shape](https://humanshape.mpi-inf.mpg.de)
- [CLO: adjust avatar size](https://support.clo3d.com/hc/en-us/articles/33854094900633-Adjust-Avatar-Size),
  [CLO: edit measurement](https://support.clo3d.com/hc/en-us/articles/360000013828-Edit-Measurement),
  [Browzwear 3D measuring tape](https://help.browzwear.com/en/articles/13837531-using-the-3d-measuring-tape),
  [Alvanon avatars in 3D tools (Dresscode 3D)](https://dresscode3d.com/revolutionizing-plus-size-fashion-through-digital-tools/)
- [MPFB2 (CC0 assets)](https://github.com/makehumancommunity/mpfb2), [Anny (NAVER LABS)](https://europe.naverlabs.com/blog/anny-a-free-to-use-3d-human-parametric-model-for-all-ages/),
  [anny on PyPI](https://pypi.org/project/anny/)
- [ANSUR II pilot study (DTIC)](https://apps.dtic.mil/sti/tr/pdf/ADA498172.pdf),
  [Male vs female shoulder proportions](https://www.exploreplasticsurgery.com/male-vs-female-shoulder-proportions/),
  [Body shape (Wikipedia)](https://en.wikipedia.org/wiki/Body_shape),
  [Men's vs women's tailoring](https://www.citytailors.co.uk/mens-vs-womens-custom-tailoring/)
- [ISO 8559-2:2017 sample](https://cdn.standards.iteh.ai/samples/64075/c46760e2323546b5bac124a383851cae/ISO-8559-2-2017.pdf),
  [Indian standard size charts (drop definitions)](https://textilescommittee.gov.in/wp-content/uploads/2026/09/Standard-_Standard-Body-Measurement-Size-Charts-and-Apparel-Size-Labeling-for-Indian-Male-and-Female-1.pdf),
  [ASTM D5585-95 sample](https://cdn.standards.iteh.ai/samples/6686/49f79c7b53444f04b766d4cf20aa39ae/ASTM-D5585-95-2001-.pdf),
  [ASTM D6240-24a](https://store.astm.org/d6240_d6240m-24.html)
- [Korean sizing by body type (KS K 0050)](https://koreascience.kr/article/JAKO200516049040198.pdf),
  [Body types of Mongolian women (2001)](https://koreascience.kr/article/JAKO200111921586955.page),
  [Mongolian STEPS surveys](https://link.springer.com/article/10.1186/s40608-017-0155-3)
