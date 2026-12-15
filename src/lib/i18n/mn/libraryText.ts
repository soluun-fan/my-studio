import type { Dictionary } from "@/types/i18n";

/** Номын сан (зүүн талд): ачаалах хувцас, аватар, байрлал, даавуу, чимэглэл, төслүүд. */
export const libraryText: Dictionary["library"] = {
  title: "Сан",
  label: "Номын сан",
  tabs: { garments: "Хувцас", avatars: "Аватар", poses: "Байрлал", fabrics: "Даавуу", trims: "Чимэглэл", projects: "Төсөл" },
  hint: "Картыг давхар товшиж, эсвэл 3D, 2D цонх руу чирж ачаална. «Буцаах» өмнөх байдлыг сэргээнэ.",
  current: "Хэрэглэж буй",
  making: "Өмсгөж байна…",
  failed: "Зураг алга",
  drop: "Энд тавьж ачаална",
  trimsSoon: "Чимэглэл нь товч, цахилгаан, гадна оёдлын хамт нэмэгдэнэ.",
  noProjects: "Хадгалсан эсвэл нээсэн төслүүд энд харагдана.",
  avatars: { body_female: "Бие · эмэгтэй", body_male: "Бие · эрэгтэй", form_female: "Манекен · эмэгтэй", form_male: "Манекен · эрэгтэй" },
  poses: { relaxed: "Чөлөөтэй", a_pose: "A байрлал", hands_on_hips: "Гараа ташаандаа", crossed: "Гараа эвхсэн", walking: "Алхаж буй" },
};
