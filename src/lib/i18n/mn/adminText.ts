import type { Dictionary } from "@/types/i18n";

/** Админ самбар (`/admin`, зөвхөн админд): гишүүдийн тоо, шинэ гишүүд, аль үйлчилгээ түлхүүртэй вэ. */
export const adminText: Dictionary["admin"] = {
  metaTitle: "Админ · Uran",
  title: "Админ самбар",
  openStudio: "Студи нээх",
  loadFailed: "Гишүүдийг ачаалж чадсангүй. Түр хүлээгээд дахин оролдоно уу.",
  stats: {
    total: "Гишүүд",
    newThisWeek: "Сүүлийн 7 хоногт бүртгүүлсэн",
    activeThisWeek: "Сүүлийн 7 хоногт идэвхтэй",
  },
  members: {
    title: "Шинэ гишүүд",
    name: "Нэр",
    email: "Имэйл",
    joined: "Бүртгүүлсэн",
    lastActive: "Сүүлд идэвхтэй",
    noName: "Нэргүй",
    never: "Хараахан үгүй",
    banned: "Хаагдсан",
    empty: "Одоогоор гишүүн алга.",
  },
  services: {
    title: "Үйлчилгээ",
    accounts: "Бүртгэл (Clerk)",
    database: "Өгөгдлийн сан",
    databaseStates: { postgres: "Холбогдсон", local: "Дотоод, хөгжүүлэлтийн", none: "Холбогдоогүй" },
    photoReaders: "Зураг уншигч",
    on: "Асаалттай",
    noKey: "Түлхүүргүй",
    local: "Дотоод, хамгийн сүүлд",
    readerNames: { claude: "Claude", gemini: "Gemini", groq: "Groq", ollama: "Ollama" },
  },
};
