import type { partColourText as english } from "../en/partColourText";

/** Хэсэг ба өнгө (Даавуу алхам, Шинж чанар), дээлийн чимэглэл (Загвар алхам), зургийн картын хувцасны мөр. */
export const partColourText: typeof english = {
  title: "Хэсэг ба өнгө",
  hint: "Хэсгийг энд эсвэл 3D хувцас дээр дарж, доороос өөр өнгө, хээ өгнө.",
  regions: { body: "Бие", collar: "Зах", hood: "Малгай", sleeves: "Ханцуй", cuffs: "Нударга", bands: "Тууз", edging: "Эмжээр", sash: "Бүс", knots: "Сампин товч", pockets: "Халаас" },
  sameAsBody: "Биетэй адил",
  sameAsEdging: "Эмжээртэй адил",
  own: "Өөр өнгө",
  trims: "Чимэглэл",
  trimsHint: "Эмжээр, нударганы өнгө: Даавуу › Хэсэг ба өнгө.",
  edging: "Эмжээр",
  edgings: { none: "Ижил даавуу", contrast: "Өөр өнгө" },
  knots: "Сампин товч",
  knotChoices: { none: "Үгүй", knots: "Товчтой (6)" },
  cuff: "Нударга",
  cuffs: { plain: "Энгийн", contrast: "Өөр өнгө", pointed: "Цомбон" },
  garment: "Хувцас",
  sleeves: "Ханцуй",
};
