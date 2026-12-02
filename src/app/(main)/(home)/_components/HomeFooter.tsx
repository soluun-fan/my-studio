import Link from "next/link";
import type { Dictionary } from "@/types/i18n";

export default function HomeFooter({ text }: { text: Dictionary["home"]["footer"] }) {
  return (
    <footer className="mx-auto mt-10 max-w-[1280px] px-4 pb-10 sm:px-8">
      <div className="flex flex-col items-start justify-between gap-6 rounded-lg border border-line bg-surface px-8 py-8 sm:flex-row sm:items-center">
        <div>
          <p className="text-[24px] font-semibold tracking-[-0.02em]">{text.title}</p>
          <p className="mt-1 text-[14px] text-ink-2">{text.text}</p>
        </div>
        <Link href="/studio" className="rounded-md bg-accent px-5 py-2.5 text-[14px] font-semibold text-accent-ink transition hover:brightness-110">
          {text.cta}
        </Link>
      </div>
      <p className="mt-6 text-[14px] text-ink-3">{text.note}</p>
    </footer>
  );
}
