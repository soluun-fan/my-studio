import type { Dictionary } from "@/types/i18n";

/** Нэвтрэхээс өмнө зочноос (нэвтэртэл нь хадгална, D-100), эсвэл хариулаагүй гишүүнээс нэг л удаа асуух хоёр асуулт. */
export const onboardingText: Dictionary["onboarding"] = {
  progress: "{count} асуултын {step} дэх",
  roleQuestion: "Та өөрийгөө хэн гэж тодорхойлох вэ?",
  roles: {
    designer: "Загвар зохион бүтээгч",
    tailor: "Оёдолчин / мэргэжлийн эсгүүрчин",
    student: "Загварын чиглэлийн оюутан",
    hobbyist: "Оёдол сонирхогч",
    other: "Бусад",
  },
  sourceQuestion: "Uran Studio-г анх хаанаас мэдсэн бэ?",
  sources: {
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    youtube: "YouTube",
    friend: "Найз, танил",
    school: "Сургууль",
    other: "Бусад",
  },
  otherLabel: "Дэлгэрэнгүй бичих (заавал биш)",
  back: "Буцах",
  next: "Дараах",
  complete: "Дуусгах",
  failed: "Хариултыг хадгалж чадсангүй. Дахин оролдоно уу.",
  later: "Дараа",
  doneTitle: "Баярлалаа",
  doneNote: "Бүх зүйл бэлэн.",
  guestComplete: "Нэвтэрч үргэлжлүүлэх",
  guestDoneNote: "Одоо нэвтэрнэ үү: хариулт тань бүртгэлд тань хадгалагдана.",
  haveAccount: "Бүртгэлтэй юу? Нэвтрэх",
};
