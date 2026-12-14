import type { Dictionary } from "@/types/i18n";

export const patternText: Dictionary["pattern"] = {
  pieces: { front: "УРД", back: "АР", sleeve: "ХАНЦУЙ", neckband: "ЗАХ", skirtFront: "ЮБКА УРД", skirtBack: "ЮБКА АР", pantsFront: "ӨМД УРД", pantsBack: "ӨМД АР", waistband: "БҮС", deelBack: "ДЭЭЛИЙН АР", deelOuterFront: "ИХ ЭНГЭР", deelInnerFront: "БАГА ЭНГЭР", deelSleeve: "ХАНЦУЙ", deelCollar: "БОСОО ЗАХ", sash: "БҮС", topBand: "ДЭЭД ТУУЗ" },
  cut: { fold: "НУГАЛААН ДЭЭР 1 ШИРХЭГ", pair: "2 ШИРХЭГ (ТОЛИН)", single: "1 ШИРХЭГ · РЕЗИН" },
  allowance: "Оёдлын нэмэгдэл {sa} см орсон · доод зах 2.5 см",
  placeOnFold: "НУГАЛААН ДЭЭР ТАВЬ",
  foldLine: "нугалах шугам",
  grainline: "УТАСНЫ ЧИГЛЭЛ",
  dims: {
    quarterChest: "¼ цээж {value} см",
    length: "Урт {value} см",
    shoulder: "Мөр {value} см",
    bicep: "Ханцуйн өргөн {value} см",
    cap: "Ханцуйн толгой {value} см",
    bandLength: "Туузны урт {value} см",
    bandWidth: "{value} см",
    quarterHip: "¼ ташаа {value} см",
    legWidth: "Эгэлийн өргөн {value} см",
  },
  print: {
    title: "Оёдлын эсгүүр – A4 хуудас",
    intro: "100% / Actual size-аар хэвлэнэ («fit to page» биш). Файл болгох бол «Save as PDF» сонгоно. Шалгах дөрвөлжин яг 5 см эсэхийг шалгаад, хуудас бүрийн нэг захыг хайчилж, тасархай давхцлын дагуу наана.",
    square: "5 × 5 см шалгах дөрвөлжин",
    map: "Хуудасны зураг ({columns} × {rows} хуудас):",
    tile: "{name} · мөр {row}/{rows} · багана {column}/{columns} · давхцал 1 см",
  },
};
