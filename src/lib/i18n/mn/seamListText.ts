import type { Dictionary } from "@/types/i18n";

/** Object Browser-ийн Оёдол табын оёдлын жагсаалт (C4/C5): оёдол бүр, хоёр талын урт, задлах ба буцааж оёх. */
export const seamListText: Dictionary["seamList"] = {
  intro: "Оёдол бүрийн хоёр талын урт. Засвараас болж эсгүүрээс {tolerance}-ээс илүү зөрсөн оёдол анхааруулах өнгөөр харагдана.",
  names: {
    shoulder: "Мөрний оёдол", side: "Хажуу оёдол", armhole: "Ханцуй суулгах оёдол", raglan: "Реглан оёдол", underarm: "Ханцуйны оёдол", inseam: "Дотор талын оёдол",
    crotch: "Алны оёдол", neckband: "Захны тууз", armholeBand: "Суганы тууз", waistband: "Бүслүүр", cuff: "Ханцуйвч ханцуйнд", bandJoin: "Туузны залгаас", other: "Оёдол",
  },
  bands: { neckband: "захны тууз", armholeBand: "суганы тууз", waistband: "бүслүүр", cuff: "ханцуйвч" },
  places: { left: "зүүн", right: "баруун", front: "урд", back: "ар" },
  fits: { matched: "тэнцүү", eased: "шингээсэн", stretched: "сунгасан", gathered: "хуниасласан" },
  lengths: "{a} / {b} см",
  off: "эсгүүрээс {off} см зөрсөн",
  difference: "зөрүү {d} см",
  byHand: "Оёдол {n} (гараар оёсон)",
  unpick: "Задлах",
  restore: "Буцааж оёх",
  unpicked: "задалсан",
  measuring: "Оёдлуудыг хэмжиж байна…",
  failed: "Оёдлыг хэмжиж чадсангүй. Эсгүүрээ засварлавал дахин оролдоно.",
};
