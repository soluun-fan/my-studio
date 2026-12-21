import Link from "next/link";
import AccountButton from "@/components/auth/AccountButton";
import BrandLogo from "@/components/layout/BrandLogo";
import type { Dictionary } from "@/types/i18n";

type AdminHeaderProps = { text: Dictionary["admin"]; signInLabel: string };

/** The dashboard's top bar: the mark and title, the way to the studio, and the admin's own account menu. */
export default function AdminHeader({ text, signInLabel }: AdminHeaderProps) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Link href="/" className="text-ink" aria-label="Uran">
          <BrandLogo className="size-7" />
        </Link>
        <h1 className="text-[15px] font-semibold tracking-tight">{text.title}</h1>
        <div className="ml-auto flex items-center gap-3">
          <Link href="/studio" className="text-[13px] font-medium text-ink-2 transition hover:text-ink">
            {text.openStudio}
          </Link>
          <AccountButton label={signInLabel} />
        </div>
      </div>
    </header>
  );
}
