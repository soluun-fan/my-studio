import type { GarmentType } from "@/types/garmentType";

/** A photo's garment named in everyday words and how the studio makes it (D-93), shown on the photo card. */
export const garmentTypeText = {
  /** {type}: the garment's name, {how}: what it was made as. */
  line: "Read as {type}: made as {how}.",
  /** When the garment was changed on the card since, so the way it was made no longer holds. */
  readOnly: "Read as {type}.",
  names: {
    tshirt: "a T-shirt", long_sleeve_tee: "a long-sleeved tee", polo: "a polo shirt", tank_top: "a tank top", crop_top: "a crop top", tunic: "a tunic",
    blouse: "a blouse", shirt: "a shirt", hoodie: "a hoodie", zip_hoodie: "a zip-up hoodie", sweatshirt: "a sweatshirt", sweater: "a sweater",
    cardigan: "a cardigan", vest: "a vest", jacket: "a jacket", blazer: "a blazer", coat: "a coat", trench_coat: "a trench coat", poncho: "a poncho",
    cape: "a cape", dress: "a dress", jumpsuit: "a jumpsuit", overalls: "overalls", skirt: "a skirt", trousers: "trousers", jeans: "jeans",
    shorts: "shorts", leggings: "leggings", deel: "a deel", kimono: "a kimono", robe: "a robe", other_clothing: "a garment", not_clothing: "no garment",
  } satisfies Record<GarmentType, string>,
  madeAs: {
    tshirt: "a T-shirt", long_sleeve_tee: "a T-shirt with long sleeves", polo: "a T-shirt with a polo collar",
    tank_top: "a T-shirt with short sleeves (no sleeveless top is drafted yet)", crop_top: "a cropped T-shirt", tunic: "a long T-shirt",
    blouse: "a T-shirt in the blouse’s cloth", shirt: "a buttoned jacket in the shirt’s cloth, without its collar (the jacket’s shirt collar does not drape cleanly yet)", hoodie: "a T-shirt with a hood",
    zip_hoodie: "a jacket with a hood and a zip", sweatshirt: "a long-sleeved T-shirt in the sweatshirt’s cloth",
    sweater: "a long-sleeved T-shirt in the sweater’s cloth", cardigan: "a buttoned jacket in the cardigan’s cloth",
    vest: "a buttoned jacket with sleeves (no sleeveless jacket is drafted yet)", jacket: "the jacket", blazer: "the tailored blazer",
    coat: "a long jacket", trench_coat: "a long buttoned jacket, without its collar (the jacket’s shirt collar does not drape cleanly yet)", poncho: "a T-shirt with a cape collar", cape: "a T-shirt with a cape collar",
    dress: "the dress", jumpsuit: "a T-shirt with trousers of the same cloth under it, not joined at the waist",
    overalls: "trousers, without the bib and straps", skirt: "the skirt", trousers: "trousers", jeans: "trousers in the jeans’ cloth",
    shorts: "short trousers", leggings: "slim tapered trousers", deel: "the deel", kimono: "a deel (a wrapped front, sleeves cut in one)",
    robe: "a deel (a wrapped front, sleeves cut in one)", other_clothing: "the closest garment Uran drafts", not_clothing: "the closest tee",
  } satisfies Record<GarmentType, string>,
};
