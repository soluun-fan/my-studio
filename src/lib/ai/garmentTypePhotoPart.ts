import type { PhotoPart } from "@/types/photoParts";

/**
 * The garment named in everyday words (D-87), alongside `garment`, so a shirt, hoodie or jumpsuit is made as the nearest garment Uran
 * drafts instead of turned away. Same values as `GARMENT_TYPES`. Not in `PHOTO_PARTS` (the core ask, whose grammar Claude already finds
 * too large): it is for the extras request, and until that exists no reader is asked it, so readings open as before.
 */
export const GARMENT_TYPE_PHOTO_PART: PhotoPart = {
  field: "garmentType",
  about: "Always answer: the same garment you read for garment, named in everyday words. A shirt that buttons down its whole front is \"shirt\" here even when garment is \"other\"; answer \"not_clothing\" only when no garment is visible at all.",
  choices: [
    { value: "tshirt", look: "a short-sleeved knit tee" },
    { value: "long_sleeve_tee", look: "a knit tee with long sleeves, no rib welt at the hem" },
    { value: "polo", look: "a knit top with a rib collar and a short button placket" },
    { value: "tank_top", look: "no sleeves: tank, vest top, camisole" },
    { value: "crop_top", look: "a top ending above the waist" },
    { value: "tunic", look: "a long top to the upper thigh" },
    { value: "blouse", look: "a woven top that does not button all the way down" },
    { value: "shirt", look: "buttons down the whole front, a shirt collar: dress shirt, button-down, flannel shirt" },
    { value: "hoodie", look: "a knit pullover with a hood" },
    { value: "zip_hoodie", look: "a knit top with a hood and a zip all the way down" },
    { value: "sweatshirt", look: "a heavy knit pullover with rib cuffs and welt, no hood" },
    { value: "sweater", look: "a knitted jumper or pullover, often with visible stitches" },
    { value: "cardigan", look: "a knitted top that opens down the front, buttons or none" },
    { value: "vest", look: "a sleeveless garment open down the front: waistcoat, gilet, puffer vest" },
    { value: "jacket", look: "a short coat with sleeves: bomber, denim, puffer, track or rain jacket" },
    { value: "blazer", look: "a tailored jacket with lapels" },
    { value: "coat", look: "outerwear to mid-thigh or lower" },
    { value: "trench_coat", look: "a long coat with a collar, a belt and often a double row of buttons" },
    { value: "poncho", look: "a wide piece over the shoulders with a hole for the head, no sleeves" },
    { value: "cape", look: "hangs from the shoulders, open or not, no sleeves" },
    { value: "dress", look: "any dress" },
    { value: "jumpsuit", look: "top and trousers in one piece: jumpsuit, playsuit, romper, boiler suit" },
    { value: "overalls", look: "trousers with a bib and straps over the shoulders: dungarees" },
    { value: "skirt", look: "any skirt" },
    { value: "trousers", look: "trousers that are not jeans: chinos, joggers, suit, cargo" },
    { value: "jeans", look: "denim trousers" },
    { value: "shorts", look: "trousers ending above the knee" },
    { value: "leggings", look: "skin-tight knit trousers" },
    { value: "deel", look: "a Mongolian deel" },
    { value: "kimono", look: "a kimono, hanbok jacket or similar wrapped robe with wide sleeves" },
    { value: "robe", look: "a bathrobe, dressing gown or caftan" },
    { value: "other_clothing", look: "a garment none of these names" },
    { value: "not_clothing", look: "no garment: a bag, shoes, jewellery, a room, a drawing" },
  ],
};
