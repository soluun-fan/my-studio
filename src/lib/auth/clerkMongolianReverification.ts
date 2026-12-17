import { mnMN } from "@clerk/localizations";

type Reverification = NonNullable<typeof mnMN.reverification>;

const stillVerifying = "Баталгаажуулалт шаардлагатай";

/**
 * The window Clerk opens before a sensitive change in the profile (new password, removing an email, deleting the account)
 * to check it is really the owner. Clerk's Mongolian leaves it in English; passkeys and phone are off, so not covered.
 */
export const clerkMongolianReverification: Reverification = {
  ...mnMN.reverification,
  password: {
    ...mnMN.reverification?.password,
    title: stillVerifying,
    subtitle: "Үргэлжлүүлэхийн тулд одоогийн нууц үгээ оруулна уу",
    actionLink: "Өөр арга ашиглах",
  },
  emailCode: {
    ...mnMN.reverification?.emailCode,
    title: stillVerifying,
    subtitle: "Үргэлжлүүлэхийн тулд имэйлд ирсэн кодыг оруулна уу",
    formTitle: "Баталгаажуулах код",
    resendButton: "Код ирээгүй юу? Дахин илгээх",
  },
  totpMfa: {
    ...mnMN.reverification?.totpMfa,
    title: stillVerifying,
    subtitle: "Үргэлжлүүлэхийн тулд баталгаажуулах апп-ын үүсгэсэн кодыг оруулна уу",
    formTitle: "Баталгаажуулах код",
  },
  backupCodeMfa: {
    ...mnMN.reverification?.backupCodeMfa,
    title: "Нөөц код оруулах",
    subtitle: "Хоёр шаттай баталгаажуулалтыг тохируулахдаа авсан нөөц кодоо оруулна уу",
  },
  alternativeMethods: {
    ...mnMN.reverification?.alternativeMethods,
    title: "Өөр арга ашиглах",
    subtitle: "Асуудал гарсан уу? Эдгээрийн аль нэгээр баталгаажуулж болно.",
    actionText: "Эдгээрийн аль нь ч байхгүй юу?",
    actionLink: "Тусламж авах",
    blockButton__backupCode: "Нөөц код ашиглах",
    blockButton__emailCode: "{{identifier}} руу код илгээх",
    blockButton__password: "Нууц үгээрээ үргэлжлүүлэх",
    blockButton__totp: "Баталгаажуулах апп ашиглах",
    getHelp: {
      title: "Тусламж авах",
      content: "Бүртгэлээ баталгаажуулахад бэрхшээл гарвал бидэнд имэйл бичнэ үү. Хандалтыг тань аль болох хурдан сэргээнэ.",
      blockButton__emailSupport: "Тусламжид имэйл бичих",
    },
  },
  noAvailableMethods: {
    ...mnMN.reverification?.noAvailableMethods,
    title: "Бүртгэлийг баталгаажуулж чадсангүй",
    subtitle: "Алдаа гарлаа",
    message: "Баталгаажуулалтыг үргэлжлүүлэх боломжгүй. Тохирох баталгаажуулах арга тохируулаагүй байна.",
  },
  passwordCompromised: {
    ...mnMN.reverification?.passwordCompromised,
    title: "Нууц үг алдагдсан",
    subtitle__saveNewPassword: "Одоогийн нууц үгээ цаашид ашиглах боломжгүй. Шинэ нууц үгээ хадгалахын тулд өөрийгөө баталгаажуулна уу.",
  },
  passwordPwned: {
    ...mnMN.reverification?.passwordPwned,
    title: "Нууц үг алдагдсан",
    subtitle__saveNewPassword: "Одоогийн нууц үг тань өөр газар алдагдсан байна. Шинэ нууц үгээ хадгалахын тулд өөрийгөө баталгаажуулна уу.",
  },
  resetPassword: { ...mnMN.reverification?.resetPassword, title: "Шинэ нууц үг тохируулах", formButtonPrimary: "Үргэлжлүүлэх" },
  resetPasswordAlternativeMethods: {
    ...mnMN.reverification?.resetPasswordAlternativeMethods,
    blockButton__resetPassword: "Нууц үгээ сэргээх",
    label__alternativeMethods: "Эсвэл өөр аргаар баталгаажуулах",
  },
  resetPasswordCode: {
    ...mnMN.reverification?.resetPasswordCode,
    title__saveNewPassword_email: "Имэйлээ шалгана уу",
    subtitle__saveNewPassword_email: "Шинэ нууц үгээ хадгалахын тулд имэйлд ирсэн кодыг оруулна уу",
    formTitle: "Нууц үг сэргээх код",
    resendButton: "Код ирээгүй юу? Дахин илгээх",
  },
};
