import type { Dictionary } from "@/types/i18n";

/** Номын сан (зүүн талд): ачаалах хувцас, аватар, байрлал, даавуу, чимэглэл, төслүүд. */
export const libraryText: Dictionary["library"] = {
  title: "Сан",
  label: "Номын сан",
  tabs: { garments: "Хувцас", avatars: "Аватар", projects: "Төсөл" },
  hint: "Картыг давхар товшиж эсвэл цонх руу чирж ачаална.",
  current: "Хэрэглэж буй",
  making: "Өмсгөж байна…",
  failed: "Зураг алга",
  drop: "Энд тавьж ачаална",
  noProjects: "Хадгалсан эсвэл нээсэн төслүүд энд харагдана.",
  avatars: { body_female: "Бие · эмэгтэй", body_male: "Бие · эрэгтэй", form_female: "Манекен · эмэгтэй", form_male: "Манекен · эрэгтэй" },
};
