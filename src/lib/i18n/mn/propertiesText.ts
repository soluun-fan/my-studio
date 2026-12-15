import type { Dictionary } from "@/types/i18n";

/** Баруун багана: хувцас юунаас бүтсэн (объектууд) ба сонгосон даавууны шинж чанар. */
export const propertiesText: Dictionary["properties"] = {
  label: "Объект ба шинж чанар",
  objects: "Объектууд",
  fabrics: "Даавуу",
  bands: "Резин (зах, ханцуйн амсар)",
  editor: "Шинж чанар",
  preset: "Даавууны төрөл",
  physics: "Физик шинж",
  tuned: "Өөрчилсөн",
  reset: "Анхны утга руу",
  hint: "Өөрчлөлт «Амьдаар оёх» үед шууд харагдана; эцсийн хувилбар араас нь шинэчлэгдэнэ.",
  piece: "Эсгүүрийн хэсэг",
  pieceFabric: "Даавуу",
  garmentFabric: "Хувцасны даавуу ({name})",
  pieceHint: "Өөр хэсгийн даавууг солихдоо 2D эсвэл 3D дээр тэр хэсгийг сонгоно.",
  colour: "{name} даавууны өнгө",
  usedBy: "Хэрэглэсэн:",
  names: {
    gsm: "Жин (г/м²)",
    bendingLengthCm: "Нугаралтын урт (см)",
    weftStiffness: "Сунал, хөндлөн утас (Н/м)",
    warpStiffness: "Сунал, дагуу утас (Н/м)",
    shearStiffness: "Хазайлт (Н/м)",
    damping: "Дотоод сааруулалт (1/с)",
  },
};
