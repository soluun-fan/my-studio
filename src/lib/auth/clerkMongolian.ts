import { mnMN } from "@clerk/localizations";

/**
 * Clerk's Mongolian texts with the gaps it leaves in English filled in, for the ways Uran signs people in: Google, or email
 * with a password (phone is off in Clerk's settings). Its own texts are kept; only missing ones are added here.
 */
export const clerkMongolian: typeof mnMN = {
  ...mnMN,
  formFieldInputPlaceholder__signUpPassword: "Нууц үг үүсгэх",
  formFieldInput__emailAddress_format: "Жишээ нь: name@example.com",
  signIn: {
    ...mnMN.signIn,
    start: { ...mnMN.signIn?.start, titleCombined: "{{applicationName}} руу үргэлжлүүлэх" },
    passwordCompromised: { ...mnMN.signIn?.passwordCompromised, title: "Нууц үг алдагдсан" },
    passwordPwned: { ...mnMN.signIn?.passwordPwned, title: "Нууц үг алдагдсан" },
    passwordUntrusted: { ...mnMN.signIn?.passwordUntrusted, title: "Нууц үг найдваргүй" },
    protectCheck: {
      title: "Хүсэлтийг шалгаж байна",
      subtitle: "Таны хүсэлтийг шалгаж байна, түр хүлээнэ үү.",
      loading: "Ачаалж байна…",
      retryButton: "Дахин оролдох",
    },
  },
  signUp: {
    ...mnMN.signUp,
    protectCheck: {
      title: "Хүсэлтийг шалгаж байна",
      subtitle: "Таны хүсэлтийг шалгаж байна, түр хүлээнэ үү.",
      loading: "Ачаалж байна…",
      retryButton: "Дахин оролдох",
    },
  },
  unstable__errors: {
    ...mnMN.unstable__errors,
    action_blocked: "Энэ үйлдлийг хийж чадсангүй. Дараа дахин оролдоно уу.",
    external_account_not_found: "Бүртгэл олдсонгүй. Бүртгүүлэх эсвэл өөр бүртгэлээр нэвтэрнэ үү.",
    form_new_password_matches_current: "Шинэ нууц үг одоогийнхтой ижил байж болохгүй.",
    form_password_pwned__sign_in:
      "Энэ нууц үг өөр газар алдагдсан нууц үгсийн дунд байгаа тул ашиглах боломжгүй. Нууц үгээ шинэчилнэ үү.",
    form_password_untrusted__sign_in:
      "Таны нууц үг алдагдсан байж болзошгүй. Өөр аргаар нэвтэрнэ үү; нэвтэрсний дараа нууц үгээ шинэчлэх шаардлагатай.",
    oauth_access_denied: "Та бүртгэлдээ хандах зөвшөөрөл өгөөгүй байна.",
    protect_check_execution_failed: "Шалгалт дуусаагүй. Дахин оролдоно уу.",
    protect_check_timed_out: "Шалгалт хугацаандаа дуусаагүй. Дахин оролдоно уу.",
    signup_rate_limit_exceeded: "Хэт олон оролдлого хийлээ. Түр хүлээгээд дахин оролдоно уу.",
    something_went_wrong: "Алдаа гарлаа. Дахин оролдоно уу.",
  },
};
