import type { Dictionary } from "@/types/i18n";

/** Объект хөтчийн хавтсууд ба жагсаалтууд (A5). */
export const browserText: Dictionary["browser"] = {
  label: "Объект хөтчийн жагсаалтууд",
  tabs: { garments: "Хувцас", fabrics: "Даавуу", pieces: "Хэсгүүд", colourways: "Өнгөний хувилбар", trims: "Чимэглэл", sewing: "Оёдол" },
  notYet: "Студийн дараагийн шатанд нэмэгдэнэ.",
  rename: "{name}-ын нэр",
  hide: "{name}-ыг 2D, 3D-д нуух",
  show: "{name}-ыг харуулах",
  lock: "{name}-ыг хуудсан дээр засахаас түгжих",
  unlock: "{name}-ын түгжээг тайлах",
  colourway: "Өнгөний хувилбар {n}",
  addColourway: "Нэмэх",
  removeColourway: "Устгах",
};
