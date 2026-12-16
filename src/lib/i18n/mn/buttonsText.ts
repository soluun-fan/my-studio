import type { buttonsText as english } from "../en/buttonsText";

/** Товчны хэрэгслийн үгс (G1). */
export const buttonsText: typeof english = {
  tool: "Товч ба товчны нүх",
  modes: { button: "Товч", hole: "Товчны нүх", link: "Товчлох" },
  hints: {
    button: "Хэсэг дээр дарж тэнд товч хадна.",
    hole: "Хэсэг дээр дарж товчонд тохирох нүх гаргана.",
    link: "Товч дээр, дараа нь түүний орох нүхэн дээр дарна. 3D дээр хоёулаа хамт барина.",
    linking: "Одоо энэ товчны нүхэн дээр дарна уу.",
  },
  size: "Хэмжээ (мм)", holes: "Утасны нүх", colour: "Өнгө", across: "Хөндлөн", along: "Утасны дагуу", slit: "Нүхний чиглэл",
  buttonName: "Товч {n}", holeName: "Товчны нүх {n}", buttonedTo: "{n}-р нүхээр товчилсон", unbutton: "Товч тайлах", remove: "Устгах",
  none: "Одоохондоо товч алга.",
};
