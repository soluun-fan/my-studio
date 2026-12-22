import type { PhotoPart } from "@/types/photoParts";

/**
 * The garment worn below the top that was read (coverage audit item 1): which it is, how close it sits and how long it is, part
 * of `PHOTO_PARTS`. The studio puts it on under the top in 3D; its colour is measured from the photo's pixels.
 */
export const LOWER_PHOTO_PARTS: PhotoPart[] = [
  { field: "lowerGarment", about: "Only when garment is \"tee\", \"jacket\" or \"other\" (a shirt): what the person wears below it, from the waist down.", otherwise: "none", choices: [
    { value: "none", look: "nothing below the top is visible: the photo is cut off at the waist, or the top is a dress-length tunic" },
    { value: "jeans", look: "trousers in denim: indigo, black or washed blue twill, often with rivets, stitching and five pockets, to below the knee" },
    { value: "trousers", look: "any other trousers to below the knee: chinos, cargo, suit, joggers, leggings" },
    { value: "shorts", look: "trousers ending above the knee, denim or not" },
    { value: "skirt", look: "a skirt, any length" },
  ] },
  { field: "lowerFit", about: "How the garment below the top sits.", otherwise: "regular", choices: [
    { value: "slim", look: "close to the leg or hips: skinny jeans, leggings, a pencil skirt" },
    { value: "regular", look: "straight, a little room" },
    { value: "wide", look: "wide or baggy legs, flares, a full or flared skirt" },
  ] },
  { field: "lowerLength", about: "How far the garment below the top reaches. Trousers: short above the knee, medium cropped above the ankle, long to the ankle or floor. Skirt: short above the knee, medium to the knee, long to the calf or ankle.", otherwise: "long", choices: [
    { value: "short", look: "" },
    { value: "medium", look: "" },
    { value: "long", look: "" },
  ] },
];
