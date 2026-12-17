import type { stillText as english } from "../en/stillText";

/** Өндөр чанартай дүрслэлийн цонхны үгс (I1). */
export const stillText: typeof english = {
  title: "Өндөр чанартай дүрслэл",
  hint: "3D цонхны одоогийн харагдацыг PNG зураг болгон хадгална.",
  size: "Хэмжээ", sizes: { "2k": "2K (2048 px)", "4k": "4K (4096 px)" },
  transparent: "Тунгалаг дэвсгэр",
  light: "Гэрэлтүүлэг", lights: { studio: "Студи", soft: "Зөөлөн", dramatic: "Драматик" },
  render: "Дүрслээд татах", rendering: "Дүрсэлж байна…", cancel: "Болих", close: "Хаах",
  failed: "Дүрслэл бүтсэнгүй. 2K-г сонгох, эсвэл бусад табаа хаагаад дахин оролдоно уу.",
};
