import type { Dictionary } from "@/types/i18n";

/** Аватарын эргэн тойрон дахь байрлуулах цэгүүд (C6), 3D цонхонд. */
export const arrangementText: Dictionary["arrangement"] = {
  hint: "Хэсгээ сонгоод цэг дээр дарвал голыг нь тэнд байрлуулна · хос хэсгийн нөгөөх нь эсрэг талын цэг дээр очно · Shift+F цэгүүдийг нууна",
  pickFirst: "Эхлээд хэсгээ сонгоод, дараа нь цэг дээр дарна уу.",
  point: "{part}, {side}, {level}",
  neckPoint: "{part}, {side}",
  parts: { trunk: "Их бие", neck: "Хүзүү", armLeft: "Зүүн гар", armRight: "Баруун гар" },
  sides: { front: "урд тал", back: "ар тал", left: "зүүн тал", right: "баруун тал", outside: "гадна тал" },
  levels: { chest: "цээж", waist: "бэлхүүс", hip: "ташаа", upper: "мөрөөс тохой", lower: "тохойноос бугуй" },
};
