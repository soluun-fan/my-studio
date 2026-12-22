import { jacketStepsText } from "./jacketStepsText";
import { partText } from "./partText";

export const sewingText = {
  units: { metres: "m", yards: "yd" },
  fabricTitle: "Fabric needed",
  guideTitle: "Sewing steps · {count}",
  folds: {
    halfFold: { note: "folded in half lengthwise", step: "Fold it in half lengthwise" },
    centreFolds: { note: "both selvedges folded to the centre", step: "Fold both selvedges to the centre" },
  },
  yardage: "{width} cm wide fabric, {fold}. About {length} cm incl. 10% for shrinkage. Add ~0.2 m rib for the neckband.",
  steps: {
    prepare: {
      title: "Prepare and cut",
      detail: "Wash the fabric first. {fold}. Put FRONT and BACK on the fold, cut the SLEEVE twice and the NECKBAND once. Snip the notches, no deeper than {sa}.",
    },
    preparePolo: {
      title: "Prepare and cut",
      detail: "Wash the fabric first. {fold}. Put FRONT and BACK on the fold, cut the SLEEVE twice, the PLACKET twice and the COLLAR (and a shirt's COLLAR STAND; a henley's rib NECKBAND) once. Interface the placket strips and a woven collar. Snip the notches, no deeper than {sa}.",
    },
    shoulders: {
      title: "Sew the shoulders",
      detail: "Right sides together, sew front to back at the shoulders with {sa}. Add clear elastic so the seam does not stretch.",
    },
    crew: {
      title: "Attach the crew neckband",
      detail: "Sew the NECKBAND into a ring and fold it in half lengthways. Quarter-mark band and neckline, match the marks and stretch the band evenly onto the neckline with {sa}.",
    },
    vneck: {
      title: "Bind the V-neck",
      detail: "Fold the NECKBAND in half lengthways. Starting at the V point, stretch it gently onto the neckline with {sa}, then fold the two ends into a mitre at the V and topstitch.",
    },
    placket: {
      title: "Set in the placket",
      detail: "Cut the 3 × 10 cm opening at centre front. Fold each PLACKET strip lengthways, sew the over strip to the wearer's right side of the opening and the under strip to the left with {sa}, then stitch both feet across the bottom of the opening.",
    },
    poloCollar: {
      title: "Attach the polo collar",
      detail: "Fold the COLLAR lengthways, match its ends to the middle of each placket strip and sew it round the neckline with {sa}. Turn it down at the middle of its depth and sew the buttons and buttonholes on the placket.",
    },
    mandarinCollar: {
      title: "Attach the mandarin collar",
      detail: "Fold the COLLAR lengthways, match its ends to the middle of each placket strip and sew it round the neckline with {sa} so it stands up. Topstitch close to the seam and sew the buttons and buttonholes on the placket.",
    },
    pocket: {
      title: "Sew on the pocket",
      detail: "Turn the POCKET's top edge under twice and stitch it. Press the other three edges under by {sa}, place the pocket on the left chest as the dashed lines on the FRONT show, and topstitch its sides and bottom close to the edge, backstitching at the top corners.",
    },
    prepareZip: {
      title: "Prepare and cut",
      detail: "Wash the fabric first. {fold}. Put FRONT and BACK on the fold, cut the SLEEVE twice and the COLLAR (and a shirt's COLLAR STAND; a henley's rib NECKBAND) once. Buy an 18 cm closed-end zip. Snip the notches, no deeper than {sa}.",
    },
    zip: {
      title: "Set in the quarter zip",
      detail: "Cut the 1 × 18 cm opening at centre front and stay its corners. Sew each zip tape to its side of the opening with {sa}, the teeth meeting at centre front, and stitch the zip's foot across the bottom of the opening.",
    },
    prepareHood: {
      title: "Prepare and cut",
      detail: "Wash the fabric first. {fold}. Put FRONT and BACK on the fold, cut the SLEEVE twice and the HOOD twice, the second a mirror image of the first. Snip the notches, no deeper than {sa}.",
    },
    hood: {
      title: "Attach the hood",
      detail: "Right sides together, sew the two HOOD pieces along the curved head seam with {sa}. Turn the front edge under twice and stitch it. Pin the hood's neck edge round the neckline, the head seam at centre back and its notches at the shoulder seams, the front edges meeting at centre front, and sew with {sa}. Neaten the seam with tape.",
    },
    henleyBand: {
      title: "Attach the henley band",
      detail: "Fold the rib NECKBAND lengthways, match its ends to the middle of each placket strip and sew it round the neckline with {sa}, easing it in without stretching. Sew the buttons and buttonholes on the placket.",
    },
    shirtCollar: {
      title: "Attach the shirt collar",
      detail: "Fold the COLLAR lengthways and sew it to the top edge of the COLLAR STAND. Match the stand's ends to the middle of each placket strip and sew it round the neckline with {sa}; turn the collar down over the stand and sew the buttons and buttonholes on the placket.",
    },
    sleeves: {
      title: "Set in the sleeves",
      detail: "Match the top notch to the shoulder seam, 1 notch to the front and 2 notches to the back. Ease the cap in and sew with {sa}.",
    },
    sleevesPuff: {
      title: "Gather and set in the sleeves",
      detail: "Run two gathering rows across the cap between the notches, match the top notch to the shoulder seam, draw the gathers up to fit the armhole and sew with {sa}.",
    },
    sleevesDropped: {
      title: "Sew on the sleeves",
      detail: "Flat, before closing the sides: match the top notch to the shoulder seam and sew the shallow cap to the armhole with {sa}.",
    },
    cuffs: {
      title: "Sew on the cuffs",
      detail: "Sew each cuff into a ring, fold it in half lengthways, quarter-mark it and stretch it evenly onto the sleeve hem, its join at the underarm seam, with {sa}.",
    },
    cuffsBishop: {
      title: "Gather the sleeves into the cuffs",
      detail: "Run two gathering rows round each sleeve hem, sew each cuff into a ring and fold it in half, draw the gathers up to fit it and sew it on with {sa}, its join at the underarm seam.",
    },
    sleevesRaglan: {
      title: "Sew the raglan seams",
      detail: "Sew each sleeve's front edge to the front and its back edge to the back (1 notch front, 2 notches back), from the neck down to the underarm, with {sa}. The neckline then runs over the sleeve tops.",
    },
    sides: { title: "Close the sides", detail: "Sew from the sleeve hem through the underarm to the body hem in one go, matching the waist notch." },
    sleeveHemShort: { title: "Hem the sleeves", detail: "Turn up the 2.5 cm hem and sew with a twin needle or coverstitch." },
    sleeveHemLong: { title: "Hem the sleeves", detail: "Turn up 2.5 cm and twin-needle, or add a rib cuff about 80% of the sleeve opening." },
    bodyHem: { title: "Hem the body", detail: "Press up the 2.5 cm hem and twin-needle. Steam lightly so it does not ripple." },
    backZip: { title: "Set in the back zip and the neckband", detail: "You need an 18 cm zip. Cut the 1 × 18 cm opening at centre back and stay its corners. Sew each zip tape to its side of the opening with {sa}, the teeth meeting at centre back, and stitch the zip's foot across the bottom. Sew the neckband from one tape's top round to the other's, ends turned in: not into a ring." },
    sidesSlit: { title: "Close the sides to the slits", detail: "Sew from the sleeve hem through the underarm, matching the waist notch, and stop at the slit mark 8 cm above the hem; backstitch there. Press the slit allowances back." },
    bodyHemCurved: { title: "Hem the body", detail: "Press up the 2.5 cm hem, easing it round the curves with steam so it lies flat, then twin-needle. With slits, turn the hem and the slit edges together and stitch round the corner." },
  },
  yardageWaistband: "{width} cm wide fabric, {fold}. About {length} cm incl. 10% for shrinkage. Add ~0.1 m rib and a 2.5 cm elastic for the waistband.",
  trims: {
    strap: { title: "Cut the {name}", detail: "Cut a strap {width} cm wide and {length} cm long: it closes round the waist over the garment. Add the length your buckle needs, then fit the buckle." },
    elastic: { title: "Make the {name}", detail: "Cut {width} cm wide elastic {length} cm long (it is stretched a little to fit) plus 2 cm. Overlap the ends 2 cm and zigzag them into a ring." },
    fabricBelt: { title: "Make the {name}", detail: "Cut it from the garment fabric, {width} × {length} cm{sa}. Press the allowances under, edgestitch round it and join the ends into a ring." },
    tie: { title: "Make and attach the {name}", detail: "Cut a strip {width} × {length} cm{sa}. Press the long edges and the free end under, edgestitch them, then sew the top end into the edge it hangs from." },
    withSa: " plus {sa} cm all round",
    zipper: { title: "Sew in the zip", detail: "You need a {length} cm zip. Pin its tapes along both edges of the seam it closes, teeth on the seam line, and sew each side with a zipper foot." },
    buyTitle: "Also needed",
    buy: { strap: "{name}: strap {width} cm wide, {length} cm", elastic: "{name}: elastic {width} cm wide, {length} cm + 2 cm", zipper: "Zip, {length} cm" },
  },
  dressSteps: {
    prepare: { title: "Prepare and cut", detail: "Wash the fabric first. {fold}. Put every piece marked ON FOLD on the fold; cut the bands once, the armhole bands twice. Snip the notches, no deeper than {sa}." },
    shoulders: { title: "Sew the shoulders", detail: "Right sides together, sew front to back at the shoulders with {sa}. Add clear elastic so the seam does not stretch." },
    neckband: { title: "Attach the neckband", detail: "Sew the NECKBAND into a ring and fold it lengthways. Quarter-mark band and neckline and stretch the band evenly onto the neckline with {sa}." },
    backZip: { title: "Set in the back zip and the neckband", detail: "You need an 18 cm zip. Cut the 1 × 18 cm opening at centre back and stay its corners. Sew each zip tape to its side of the opening with {sa}, the teeth meeting at centre back, and stitch the zip's foot across the bottom. Sew the neckband from one tape's top round to the other's, ends turned in: not into a ring." },
    topBand: { title: "Make the top band", detail: "Close the bodice sides first. Sew the TOP BAND into a ring, fold it lengthways, thread elastic and stretch it onto the top edge." },
    armholes: { title: "Bind the armholes", detail: "Fold each ARMHOLE BAND in half lengthways. Lay it on an armhole from the back underarm, notch to the shoulder seam, stretch it evenly to the front underarm and sew with {sa}. The side seam closes its ends." },
    sides: { title: "Close the sides", detail: "Sew from the armhole through the waist notch to the hem in one go, with {sa}." },
    prepareSleeved: { title: "Prepare and cut", detail: "Wash the fabric first. {fold}. Put every piece marked ON FOLD on the fold; cut the SLEEVE twice and the neckband once. Snip the notches, no deeper than {sa}." },
    sleevedSides: { title: "Close the sides", detail: "Sew from the sleeve hem through the underarm and the waist notch to the hem in one go, with {sa}." },
    sleevedBodiceSides: { title: "Close the bodice and skirt sides", detail: "Sew from the sleeve hem through the underarm down the bodice side, then the skirt sides, each with {sa}." },
    bodiceSides: { title: "Close the bodice and skirt sides", detail: "Sew the bodice sides, then the skirt sides, each with {sa}." },
    gather: { title: "Gather the skirt", detail: "Run two rows of long stitches along the skirt top and pull them up until it matches the bodice waist." },
    waist: { title: "Join bodice and skirt", detail: "Match side seams and centres, sew the waist seam with {sa} and add clear elastic so it holds its size." },
    sash: { title: "Make the sash", detail: "Fold the SASH right sides together, sew the long edge and the ends with {sa}, leave a gap, turn it out and press." },
    hem: { title: "Hem the dress", detail: "Press up the 2.5 cm hem and twin-needle. Steam lightly so it does not ripple." },
  },
  jacketSteps: jacketStepsText,
  kindSteps: {
    skirt: [
      { title: "Prepare and cut", detail: "Wash the fabric first. {fold}. Put SKIRT FRONT and SKIRT BACK on the fold and cut the WAISTBAND once. Snip the notches, no deeper than {sa}." },
      { title: "Close the sides", detail: "Right sides together, sew front to back at both sides with {sa}, matching the hip notches." },
      { title: "Make the waistband", detail: "Sew the band into a ring, fold it in half lengthways and quarter-mark it." },
      { title: "Attach the waistband", detail: "Match the quarters to the side seams and centres and stretch the band evenly onto the skirt top. Sew with {sa}." },
      { title: "Thread the elastic", detail: "Leave a small gap in the band, thread a 2.5 cm elastic about 90% of your waist and close the gap." },
      { title: "Hem the skirt", detail: "Press up the 2.5 cm hem and twin-needle. Steam lightly so it does not ripple." },
    ],
    pants: [
      { title: "Prepare and cut", detail: "Wash the fabric first. {fold}. Cut TROUSER FRONT and TROUSER BACK twice each (mirrored). Cut the WAISTBAND once. Snip the notches, no deeper than {sa}." },
      { title: "Sew the side seams", detail: "Right sides together, sew each front leg to its back leg along the side seam with {sa}, matching the notches." },
      { title: "Sew the inseams", detail: "Sew each inseam from the hem up to the crotch with {sa}, matching the knee notches. Above the knee front and back may differ a little in length: stretch the shorter one slightly to meet the other at the crotch." },
      { title: "Join the legs", detail: "Turn one leg right side out and slide it inside the other. Sew the curved crotch seam in one go and sew it again within the seam allowance." },
      { title: "Attach the waistband", detail: "Sew the band into a ring, quarter-mark it and stretch it evenly onto the top edge with {sa}. Thread a 2.5 cm elastic about 90% of your waist through it." },
      { title: "Hem the legs", detail: "Press up the 2.5 cm hem on each leg and twin-needle." },
    ],
  },
  parts: partText,
};
