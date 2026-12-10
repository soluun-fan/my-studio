import type { Dictionary } from "@/types/i18n";

export const deelSheetText: Dictionary["deelSheet"] = {
  title: "Дээлийн эсгүүр: уламжлалт эмэгтэй (мөргүй), OYU арга",
  pieceNames: { body: "БИЕ + ХАНЦУЙ (дөрөвний нэг)", collar: "БОСОО ЗАХ (хагас)" },
  cutCounts: {
    body: "Даавууг дөрөв нугалж (уртаар ба мөрөөр) 1 удаа эсгэнэ",
    collar: "Нугалаан дээр 2 ширхэг эсгэнэ (гадна + дотор зах)",
  },
  fold: "НУГАЛААН ДЭЭР",
  grain: "Утасны чиглэл",
  lines: { backNeck: "Арын хүзүү (зөвхөн ар давхарт)", innerNeck: "Дотор энгэрийн хүзүү (зөвхөн дотор өвөрт)", enger: "Энгэрийн ам (тэмдэг, ШАЛГАХ)" },
  dims: { length: "Гол A–B", half: "Бие A–A1", sleeve: "Ханцуй A–A2", collar: "Захын урт" },
  unit: "см",
  calibration: "10 × 10 см",
  calibrationHint: "Хэвлэсний дараа энэ дөрвөлжинг хэмжинэ үү. 10 см биш бол 100 %-иар (“хуудсанд багтаах”-гүй) дахин хэвлэнэ.",
  measuredFor: "Хэмжээ",
  measurementNames: { length: "Урт", sleeve: "Ханцуй", bust: "Цээж", hip: "Өгзөг", neck: "Хүзүү", napeToWaist: "Хүзүүнээс бүсэлхий", waistToHip: "Суулын өндөр" },
  fitLabel: "Таарц",
  fitNames: { slim: "Бариу (бүсэлхий бариу)", regular: "Энгийн", loose: "Сул (цээжинд +{ease} см)" },
  allowanceNote: "Оёдлын нэмэгдэл орсон: оёдол {seam} мм, хормой {hem} мм, ханцуйн үзүүр {sleeveEnd} мм, хүзүү {neck} мм, зах {collar} мм. Нугалаанд байхгүй.",
  legend: { cut: "Эсгэх шугам", sew: "Оёх шугам", fold: "Нугалаа", mark: "Тэмдэг" },
  disclaimer: "Таны хэмжээгээр OYU аргын томьёогоор зурсан. Эсгүүрчин шалгаагүй: эхлээд туршилтын даавуунд оёж үзнэ үү.",
  tile: "Хуудас {name} · {page}/{pages} · давхцалгүй, ирмэгийг нийлүүлж наана",
};
