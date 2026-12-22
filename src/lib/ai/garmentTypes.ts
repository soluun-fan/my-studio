/**
 * The everyday words for a garment a photo reader may answer in `garmentType` (D-88), wider than the six garments Uran drafts
 * (`garment`): each is made as the nearest drafted garment by `GARMENT_TYPE_MAKES`. "other_clothing": a garment none of these names;
 * "not_clothing": no garment at all (a bag, shoes, a room), the only answer that does not open the studio.
 */
export const GARMENT_TYPES = [
  "tshirt", "long_sleeve_tee", "polo", "tank_top", "crop_top", "tunic", "blouse", "shirt", "hoodie", "zip_hoodie", "sweatshirt", "sweater",
  "cardigan", "vest", "jacket", "blazer", "coat", "trench_coat", "poncho", "cape", "dress", "jumpsuit", "overalls", "skirt", "trousers",
  "jeans", "shorts", "leggings", "deel", "kimono", "robe", "other_clothing", "not_clothing",
] as const;
