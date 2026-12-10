import type { Dictionary } from "@/types/i18n";

export const deelFeatureText: Dictionary["deelFeature"] = {
  fields: {
    style: "Төрөл",
    silhouette: "Дүрс",
    length: "Урт",
    collar: "Зах",
    opening: "Энгэр",
    closure: "Товчлол",
    sleeves: "Ханцуй",
    cuff: "Ханцуйн үзүүр",
    waist: "Бүсэлхий",
    decorations: "Чимэглэл",
  },
  values: {
    style: { women_traditional: "Уламжлалт эмэгтэй", men_traditional: "Уламжлалт эрэгтэй", modern: "Орчин үеийн", children: "Хүүхдийн", unclear: "Тодорхойгүй" },
    silhouette: { straight: "Шулуун", a_line: "Хормой руу дэлгэр", fitted: "Бариу", loose: "Сул", unclear: "Тодорхойгүй" },
    length: { ankle: "Шагай хүртэл", mid_calf: "Шилбэний дунд", knee: "Өвдөг хүртэл", above_knee: "Өвдөгнөөс дээш", unclear: "Тодорхойгүй" },
    collar: { stand: "Босоо зах", none: "Захгүй", shirt: "Цамцны зах", other: "Өөр зах", unclear: "Тодорхойгүй" },
    opening: { side_enger: "Хажуу энгэр", centre_front: "Урд голоороо", double_breasted: "Давхар энгэр", other: "Өөр", unclear: "Тодорхойгүй" },
    closure: { knot_buttons: "Сүлжмэл товч, гогцоо", buttons: "Товч", zip: "Цахилгаан", hidden: "Далд", unclear: "Тодорхойгүй" },
    sleeves: { cut_in_one: "Биетэйгээ нэг (мөргүй)", set_in: "Тусдаа оёсон", raglan: "Реглан", short: "Богино", sleeveless: "Ханцуйгүй", unclear: "Тодорхойгүй" },
    cuff: { nudarga: "Нударгатай", band: "Өргөн тууз үзүүр", plain: "Энгийн", unclear: "Тодорхойгүй" },
    waist: { sash: "Бүстэй", fitted: "Бариу", loose: "Сул", unclear: "Тодорхойгүй" },
    decorations: { piping: "Шилбэ (хөвөө)", contrast_trim: "Өөр өнгийн зах хөвөө", brocade: "Торго хээ", embroidery: "Хатгамал", none: "Байхгүй" },
  },
};
