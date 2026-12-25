import type { Dictionary } from "@/types/i18n";

/** Нэвтрэх (заавал биш: бүртгэлгүйгээр бүх зүйл ажиллана), буруу хаягийн хуудас. */
export const accountText: Dictionary["account"] = {
  signIn: "Нэвтрэх",
  notFoundTitle: "Ийм хуудас алга",
  notFoundText: "Хаяг буруу бичигдсэн, эсвэл хуудас шилжсэн байж магадгүй.",
  notFoundHome: "Нүүр хуудас руу очих",
  errorTitle: "Алдаа гарлаа",
  errorText: "Энэ хуудсыг харуулж чадсангүй. Студид хийсэн ажил тань энэ хөтөчид хадгалагдсан.",
  errorRetry: "Дахин оролдох",
  signInUnavailable: "Одоогоор нэвтрэх боломжгүй байна. Хэсэг хугацааны дараа дахин оролдоно уу.",
  inAppBrowser: {
    title: "Нэвтрэхийн тулд Uran-ыг хөтөч дээрээ нээнэ үү",
    text: "Google нь Instagram, Facebook, TikTok аппын дотор нэвтрэхийг зөвшөөрдөггүй.",
    iosSteps: "Дээд буланд байгаа ••• дээр дарж «Open in external browser»-ыг сонгоно уу, эсвэл холбоосыг хуулж Safari-д буулгана уу.",
    androidSteps: "Доорх товчоор Chrome-оор нээнэ үү, эсвэл холбоосыг хуулж хөтөч дээрээ буулгана уу.",
    openChrome: "Chrome-оор нээх",
    copyLink: "Холбоос хуулах",
    copied: "Холбоосыг хууллаа",
  },
};
