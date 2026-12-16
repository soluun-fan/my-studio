"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLocale } from "@/lib/i18n/setLocale";
import type { Locale } from "@/types/i18n";

const LANGUAGES: { value: Locale; label: string; name: string }[] = [
  { value: "mn", label: "МН", name: "Монгол" },
  { value: "en", label: "EN", name: "English" },
];

/** МН / EN. `isLarge`: 44 px tall buttons below md (touch), for the home page; the studios keep the compact switch. */
export default function LanguageSwitch({ locale, isLarge = false }: { locale: Locale; isLarge?: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const choose = (next: Locale) => {
    if (next === locale) return;
    startTransition(async () => {
      const result = await setLocale(next);
      if (!result.error) router.refresh();
    });
  };

  return (
    <div role="radiogroup" aria-label="Language / Хэл" className={`flex rounded-full border border-line-strong p-0.5 ${isPending ? "opacity-60" : ""}`}>
      {LANGUAGES.map((language) => (
        <button
          key={language.value}
          type="button"
          role="radio"
          aria-checked={language.value === locale}
          aria-label={language.name}
          onClick={() => choose(language.value)}
          className={`h-7 rounded-full px-2.5 text-[13px] font-semibold transition ${isLarge ? "max-md:h-11 max-md:min-w-11" : ""} ${
            language.value === locale ? "bg-ink text-app" : "text-ink-2 hover:text-ink"
          }`}
        >
          {language.label}
        </button>
      ))}
    </div>
  );
}
