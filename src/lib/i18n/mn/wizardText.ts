import type { Dictionary } from "@/types/i18n";

export const wizardText: Dictionary["wizard"] = {
  title: "Таны хэмжээ",
  stepOf: "{count} алхмын {step}",
  close: "Хаах",
  back: "Буцах",
  next: "Цааш",
  done: "Эсгүүрээ харах",
  skip: "Алгасах",
  reopen: "Хэнд, ямар хэмжээ",
  unit: "см",
  invalid: "{min}–{max} см",
  wearer: { title: "Хэнд зориулах вэ?", woman: "Эмэгтэй", man: "Эрэгтэй" },
  body: { title: "Биеийн тойрог: аватарыг үүгээр бүтээнэ" },
  lengths: { title: "Урт", tip: "Зөвлөгөө: танд таардаг подволкоо хэмжиж болно." },
  fields: {
    bust: { label: "Хөх", where: "Хөхний хамгийн товгор хэсгээр тойруулна" },
    chest: { label: "Цээж", where: "Суганы доогуур, хамгийн өргөн хэсгээр" },
    waistWoman: { label: "Бэлхүүс", where: "Хамгийн нарийн хэсгээр тойруулна" },
    waistMan: { label: "Бэлхүүс", where: "Хүйсний түвшинд тойруулна" },
    hip: { label: "Ташаа", where: "Ташааны хамгийн өргөн хэсгээр" },
    seat: { label: "Өгзөг", where: "Өгзөгний хамгийн товгор хэсгээр" },
    length: { label: "Подволкны урт", where: "Хүзүүний хажуугаас доод зах хүртэл" },
    sleeveShort: { label: "Ханцуй", where: "Мөрний үзүүрээс ханцуйн зах хүртэл" },
    sleeveLong: { label: "Ханцуй", where: "Мөрний үзүүрээс бугуй хүртэл" },
  },
};
