import type { Dictionary } from "@/types/i18n";

/** «Засах» цэсний буцаах, дахин хийх ба тэдгээрийн алхам болох засварын нэрс. */
export const historyText: Dictionary["history"] = {
  edit: "Засах",
  undo: "Буцаах",
  redo: "Дахин хийх",
  undoWhat: "Буцаах: {part}",
  redoWhat: "Дахин хийх: {part}",
  parts: {
    addedPart: "нэмсэн хэсэг",
    pieces: "зурсан хэсэг",
    points: "цэг зөөсөн",
    curves: "муруй засварласан",
    transform: "хэсэг хувиргасан",
    size: "хэмжээ өөрчилсөн",
    style: "загвар өөрчилсөн",
    fabric: "даавуу сольсон",
    colour: "өнгө өөрчилсөн",
    physics: "даавууны шинж",
    pieceFabric: "хэсгийн даавуу",
    layer: "хэсгийн симуляцийн тохиргоо",
    outfit: "хувцасны иж бүрдэл",
    pieceFlags: "хэсгийг нуух, түгжих",
    topstitch: "дээд оёдол",
    buttons: "товч",
    lines: "дотоод шугам",
    seams: "оёдол",
    look: "даавууны харагдац",
    avatar: "аватар өөрчилсөн",
    pose: "байрлал өөрчилсөн",
    project: "төсөл нээсэн",
  },
};
