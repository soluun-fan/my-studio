import type { printText as english } from "../en/printText";

/** Даавууны өнгө, хээ (D-72): сонголтууд, хээний нэр, эсгүүр дээрх хээ, чимэглэл. */
export const printText: typeof english = {
  colour: "Даавууны өнгө",
  colours: { oat: "Овъёос", white: "Цагаан", sage: "Саарал ногоон", lilac: "Голт бор", terracotta: "Тоосгон улаан", navy: "Хар хөх", indigo: "Индиго", black: "Хар", red: "Улаан", mustard: "Гичийн шар", forest: "Ойн ногоон" },
  ownColour: "Өөрийн өнгө сонгох",
  print: "Хээ",
  printColour: "Хээний өнгө",
  names: {
    plain: "Хээгүй", stripes: "Судалтай", pinstripe: "Нарийн судал", gingham: "Жижиг дөрвөлжин", tartan: "Шотланд дөрвөлжин", dots: "Цэгтэй",
    meander: "Алхан хээ", olzii: "Өлзий", khas: "Хас", oroolt: "Ороолт", tumenNaslan: "Түмэн наслан",
  },
  khee: { olzii: "Өлзий", khas: "Хас", alkhan: "Алхан хээ", oroolt: "Ороолт", tumenNaslan: "Түмэн наслан" },
  kheeGroup: "Монгол хээ",
  hint: "Өнгө, хээ нь 2D хэсэг болон 3D хувцас дээр харагдана; даавууны унжилтыг өөрчлөхгүй.",
  piece: "Энэ хэсгийн өнгө, хээ",
  pieceHint: "Энэ хэсгийг өөр өнгө, хээтэй даавуунаас эсгэнэ (ялгаатай мөрөвч, ханцуйвч, тууз).",
  sameAsGarment: "Хувцастай ижил",
};
