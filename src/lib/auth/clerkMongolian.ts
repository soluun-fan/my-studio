import { mnMN } from "@clerk/localizations";
import { clerkMongolianReverification } from "@/lib/auth/clerkMongolianReverification";

/**
 * Clerk's Mongolian texts with the gaps it leaves in English filled in, for the ways Uran signs people in: Google, or email
 * with a password (phone is off in Clerk's settings), and for the profile window. Its own texts are kept; only missing ones
 * are added here.
 */
export const clerkMongolian: typeof mnMN = {
  ...mnMN,
  formFieldInputPlaceholder__signUpPassword: "Нууц үг үүсгэх",
  formFieldInput__emailAddress_format: "Жишээ нь: name@example.com",
  maintenanceMode: "Засвар үйлчилгээ хийгдэж байна. Хэдэн минутын дараа дахин оролдоно уу.",
  actionBlocked: {
    ...mnMN.actionBlocked,
    title: "Энэ хүсэлтийг гүйцэтгэж чадсангүй",
    subtitle: "Таны аюулгүй байдлын үүднээс энэ хүсэлтийг гүйцэтгэх боломжгүй байна.",
    traceIdLabel: "Лавлах дугаар",
  },
  reverification: clerkMongolianReverification,
  userButton: { ...mnMN.userButton, action__openUserMenu: "Хэрэглэгчийн цэс нээх", action__closeUserMenu: "Хэрэглэгчийн цэс хаах" },
  userProfile: {
    ...mnMN.userProfile,
    emailAddressPage: {
      ...mnMN.userProfile?.emailAddressPage,
      formHint: "Энэ имэйл хаягийг бүртгэлдээ нэмэхийн өмнө баталгаажуулах шаардлагатай.",
    },
    mfaTOTPPage: {
      ...mnMN.userProfile?.mfaTOTPPage,
      authenticatorApp: { ...mnMN.userProfile?.mfaTOTPPage?.authenticatorApp, qrCodeLabel: "Баталгаажуулах апп тохируулах QR код" },
    },
    start: {
      ...mnMN.userProfile?.start,
      connectedAccountsSection: {
        ...mnMN.userProfile?.start?.connectedAccountsSection,
        subtitle__disconnected: "Энэ бүртгэлийн холболт салсан байна.",
      },
    },
  },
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
    protect_check_invalid_script: "Шалгалтыг ачаалж чадсангүй. Дахин оролдоно уу.",
    protect_check_invalid_sdk_url: "Шалгалтыг эхлүүлж чадсангүй. Дахин оролдоно уу.",
    protect_check_required: "Энэ нэвтрэлтэд нэмэлт шалгалт хэрэгтэй, гэхдээ энд харуулах боломжгүй байна. Safari эсвэл Chrome хөтөч дээр нээгээд дахин оролдоно уу.",
    protect_check_script_load_failed: "Шалгалтыг ачаалж чадсангүй. Интернэт холболтоо шалгаад дахин оролдоно уу.",
    protect_check_timed_out: "Шалгалт хугацаандаа дуусаагүй. Дахин оролдоно уу.",
    protect_check_unsupported_environment: "Энэ апп доторх хөтөч дээр шалгалт ажиллахгүй. Safari эсвэл Chrome хөтөч дээр нээгээд дахин оролдоно уу.",
    signup_rate_limit_exceeded: "Хэт олон оролдлого хийлээ. Түр хүлээгээд дахин оролдоно уу.",
    something_went_wrong: "Алдаа гарлаа. Дахин оролдоно уу.",
    too_many_requests: "Хэт олон оролдлого хийлээ. Түр хүлээгээд дахин оролдоно уу.",
    ticket_expired_code: "Энэ холбоосын хугацаа дууссан. Дахин эхлэх эсвэл шинэ холбоос авна уу.",
    ticket_invalid_code: "Энэ холбоос хүчингүй эсвэл аль хэдийн ашиглагдсан. Дахин эхлэх эсвэл шинэ холбоос авна уу.",
  },
};
