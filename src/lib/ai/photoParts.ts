import type { PhotoPart } from "@/types/photoParts";
import { CLOTH_PHOTO_PARTS } from "./clothPhotoParts";
import { TRIM_PHOTO_PARTS } from "./trimPhotoParts";
import { LOWER_PHOTO_PARTS } from "./lowerPhotoParts";

/**
 * What a garment photo is read for, part by part (E2). Each new element drafted by the studio adds its choice here with a
 * look that tells it from its neighbours; `teePhotoReadingSchema` must list the same values (checked by tests/ai/photoParts).
 */
export const PHOTO_PARTS: PhotoPart[] = [
  { field: "garment", choices: [
    { value: "tee", look: "any top, knit or woven, that does not button down its whole front: T-shirt, long-sleeve tee, polo, blouse, crop top, tank or camisole, peasant or off-shoulder top, a pullover hoodie (a knit top with a hood and no zip down the front), also a long or oversized tee or tunic that ends above mid-thigh" },
    { value: "dress", look: "one piece from the shoulders or chest down whose skirt reaches mid-thigh or lower; a top that ends at the hips or upper thigh is a tee, not a dress" },
    { value: "skirt", look: "skirt" },
    { value: "pants", look: "trousers, jeans, shorts, leggings" },
    { value: "deel", look: "a Mongolian deel: a long robe with long sleeves cut in one with the body, its front lapping across the chest to fasten at the side under the arm, often with a standing collar and a sash; a dress has no overlapping front" },
    { value: "jacket", look: "outerwear with sleeves that opens all the way down centre front: bomber, denim or trucker jacket, zip-up hoodie or track top, overshirt, windbreaker; also a blazer or a coat, with \"lapels\" or \"coat_length\" added to details" },
    { value: "other", look: "shirts that button down the whole front, bags, shoes, or when no single garment is visible" },
  ] },
  { field: "fit", choices: [
    { value: "slim", look: "close to the body" },
    { value: "regular", look: "straight with a little room" },
    { value: "oversized", look: "boxy, wide, baggy" },
  ] },
  { field: "neckline", about: "Only tees and dresses have one.", otherwise: "crew", choices: [
    { value: "crew", look: "round, close to the neck" },
    { value: "vneck", look: "a V" },
    { value: "scoop", look: "a deep wide round neck" },
    { value: "square", look: "square" },
    { value: "boat", look: "wide and shallow, almost straight from shoulder to shoulder" },
    { value: "off_shoulder", look: "the top edge runs across the chest or upper arms with the shoulders bare" },
  ] },
  { field: "skirtShape", about: "Dresses and skirts.", otherwise: "straight", choices: [
    { value: "straight", look: "a dress in one piece from shoulder to hem, no seam at the waist: shift, sheath, A-line; a pencil, straight or A-line skirt" },
    { value: "flared", look: "a fitted top and a smooth skirt flaring out from a waist seam, no gathers; a smooth skater or circle skirt" },
    { value: "gathered", look: "a fitted top and a full skirt gathered or tiered from a waist seam; a skirt gathered at the waistband, a dirndl or tiered skirt" },
  ] },
  { field: "sleeve", about: "A tee's or jacket's sleeves, or a dress's when it has them (a sleeveless dress: answer \"short\" with source \"guessed\" and add \"sleeveless\" to details).", otherwise: "short", choices: [
    { value: "short", look: "upper arm" },
    { value: "three_quarter", look: "below the elbow" },
    { value: "long", look: "to the wrist" },
  ] },
  { field: "sleeveStyle", about: "Tees only: how the sleeve is cut. Look at the shoulder seam, then at the sleeve's width from top to end.", otherwise: "setIn", choices: [
    { value: "setIn", look: "a plain sleeve, its seam on the shoulder's edge" },
    { value: "dropShoulder", look: "a plain sleeve, its seam clearly down on the upper arm: most oversized tees and sweatshirts" },
    { value: "raglan", look: "slanting seams from the neckline to the underarm, no seam on the shoulder, often in a second colour" },
    { value: "puff", look: "gathered into the armhole so it stands up round and full at the shoulder" },
    { value: "bell", look: "narrow above, flaring wide open at its end" },
    { value: "bishop", look: "long and full, gathered at the wrist into a cuff" },
  ] },
  { field: "beltWidth", about: "The belt or sash at the waist of a dress or deel: its height up the body, all its windings together, against the person's head.", otherwise: "narrow", choices: [
    { value: "narrow", look: "a cord, ribbon or slim belt, under a quarter of the head's height" },
    { value: "medium", look: "about a third of the head's height" },
    { value: "wide", look: "half the head's height or more: a broad sash, corset belt, obi or a deel's wound sash" },
  ] },
  { field: "trimColour", about: "Deels and dresses: the narrow edging or piping along the collar, the front opening, the hem or the sleeve ends.", otherwise: "none", choices: [
    { value: "none", look: "no edging, or edging in the garment's own colour" },
    { value: "contrast", look: "edging or piping in another colour, as a thin line following those edges" },
  ] },
  { field: "knotButtons", about: "Deels only: knotted cord buttons with their loops, at the collar, the chest and down the side.", otherwise: "none", choices: [
    { value: "none", look: "none visible" },
    { value: "few", look: "one to three" },
    { value: "several", look: "four or more" },
  ] },
  { field: "hemShape", about: "Tees only: the line of the hem.", otherwise: "straight", choices: [
    { value: "straight", look: "level all round, or dipping only a little at centre front" },
    { value: "shirttail", look: "curves up at both sides and rounds down at the centre, front and back alike, like a shirt's tails" },
    { value: "high_low", look: "level at the sides but clearly shorter in front than at the back" },
  ] },
  { field: "sideSlits", about: "Tees only: the side seams open for a few centimetres above the hem.", otherwise: "none", choices: [
    { value: "none", look: "the side seams are closed down to the hem" },
    { value: "slits", look: "a short split at each side of the hem" },
  ] },
  { field: "legShape", about: "Trousers only: the leg's line from the hip to the hem.", otherwise: "straight", choices: [
    { value: "straight", look: "about as wide at the hem as at the knee: chinos, straight jeans, joggers without cuffs" },
    { value: "wide", look: "widening below the hip to a hem much wider than the knee: wide-leg, palazzo" },
    { value: "flared", look: "close at the knee, then flaring out to a hem wider than the knee: flares, bootcut" },
    { value: "tapered", look: "narrowing to a close ankle: skinny jeans, slim chinos, cigarette trousers" },
  ] },
  { field: "bodyLength", about: "Tees only.", otherwise: "regular", choices: [
    { value: "cropped", look: "ends at or above the waist, a crop top" },
    { value: "regular", look: "ends around the hip" },
    { value: "longline", look: "ends well below the hip" },
  ] },
  { field: "lengthClass", about: "Dress, skirt, pants, deel and jacket only; for a tee answer \"medium\" with source \"guessed\". Jacket: short to the waist, medium to the hip, long past the hip. Deel: short to the knee, medium to the calf, long to the ankle. Dress: short above the knee, medium to the knee or calf, long to the ankle or floor. Skirt: short mini, medium to the knee, long midi or maxi. Pants: short shorts above the knee, medium cropped or capri, long full length.", choices: [
    { value: "short", look: "" },
    { value: "medium", look: "" },
    { value: "long", look: "" },
  ] },
  { field: "collar", about: "Tees and jackets: what is sewn round the neckline.", otherwise: "none", choices: [
    { value: "none", look: "no collar: a plain rib band or bound edge all round the neck, no opening at the front" },
    { value: "henley", look: "no collar: a rib band round the neck that opens at the front on a short button placket" },
    { value: "polo", look: "a soft knit collar folded down over itself, on a short button placket: a polo shirt" },
    { value: "mandarin", look: "a narrow band standing up round the neck, nothing folded down: band or Nehru collar" },
    { value: "shirt", look: "a crisp collar folded down over a separate band (the stand), points at the front: a shirt collar" },
  ] },
  { field: "deelCollar", about: "Deels only.", otherwise: "stand", choices: [
    { value: "stand", look: "a narrow band standing up round the neck" },
    { value: "none", look: "no collar: the neck edge is only bound" },
  ] },
  { field: "deelSleeveEnd", about: "Deels only: how the sleeves end.", otherwise: "plain", choices: [
    { value: "plain", look: "the sleeve ends in a straight edge all round, even with a contrast band, binding, trim or a turned-back cuff on it, and even when it is long or wide" },
    { value: "hoof_cuff", look: "the edge itself is shaped: longer over the back of the hand than on the palm side, curving up into a rounded tongue or point like a horse's hoof (туурай ханцуй). Answer it only when you can see that shape" },
  ] },
  { field: "cuff", about: "Deels only: a band of another colour round each sleeve end, often white or light, often embroidered: a turned-back cuff or a sewn-on cuff band. A thin edging line alone is \"trimColour\".", otherwise: "plain", choices: [
    { value: "plain", look: "the sleeve ends in the garment's own colour, at most a thin edging line" },
    { value: "contrast", look: "a band of another colour several centimetres deep at each sleeve end" },
  ] },
  ...TRIM_PHOTO_PARTS,
  { field: "deelOpening", about: "Deels only: where the front flap ends, seen as the wearer.", otherwise: "right", choices: [
    { value: "right", look: "the outer front laps across to the wearer's right side and fastens under the right arm" },
    { value: "left", look: "the outer front laps across to the wearer's left side" },
  ] },
  { field: "fabric", about: "The closest of the studio's cloths, judged by surface, sheen and how it hangs.", choices: [
    { value: "jersey", look: "soft knit: tees, matt, clings and folds softly" },
    { value: "poplin", look: "crisp, thin, light cotton: shirts, blouses, summer dresses; not coats" },
    { value: "linen", look: "woven with slubs, dry look, crumpled creases" },
    { value: "denim", look: "sturdy twill, diagonal weave, often indigo, stiff folds" },
    { value: "wool", look: "matt woven with body and weight, smooth or fuzzy: suiting, gabardine, flannel, tweed, felt, coats" },
    { value: "silk", look: "thin, fluid, soft shine, falls in many small folds" },
    { value: "satin", look: "smooth with a strong glossy sheen, heavier liquid drape: also shiny brocade" },
  ] },
  ...CLOTH_PHOTO_PARTS,
  ...LOWER_PHOTO_PARTS,
  { field: "print", about: "Only a pattern repeated over the whole cloth counts. A logo, graphic, badge or embroidered panel in one place, a border or trim along the edges, and the weave's own plain texture (tweed, bouclé, an even sheen) are all \"plain\". Figures (flowers, clouds, medallions) woven in the cloth's own colour and seen only where the sheen changes are \"brocade\", never a printed pattern.", choices: [
    { value: "plain", look: "one colour" },
    { value: "stripes", look: "bold stripes" },
    { value: "pinstripe", look: "fine stripes" },
    { value: "gingham", look: "small even checks" },
    { value: "tartan", look: "plaid" },
    { value: "dots", look: "dots" },
    { value: "brocade", look: "tone-on-tone: a pattern woven into the cloth in the same or nearly the same colour as the ground, seen by its sheen rather than by a second colour: brocade, jacquard, damask, Mongolian торго with woven flowers, clouds, ölzii knots or round medallions. Very common on festive deels" },
    { value: "meander", look: "any other all-over pattern in a clearly different second colour, printed florals included; never a figure in the ground's own colour" },
  ] },
];
