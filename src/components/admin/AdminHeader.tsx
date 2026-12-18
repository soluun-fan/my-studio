import Link from "next/link";
import AccountButton from "@/components/auth/AccountButton";
import type { Dictionary } from "@/types/i18n";

type AdminHeaderProps = { text: Dictionary["admin"]; signIn: string };

/** The admin pages' top bar: the dashboard's name, a way back to the studio and the account menu. */
export default function AdminHeader({ text, signIn }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-12 items-center gap-4 border-b border-line bg-surface px-5">
      <Link href="/admin" className="text-sm font-semibold text-ink">
        Uran <span className="text-ink-3">/</span> {text.title}
      </Link>
      <nav className="ml-auto flex items-center gap-3">
        <Link href="/studio" className="text-[13px] text-ink-2 hover:text-ink">
          {text.backToStudio}
        </Link>
        <AccountButton label={signIn} />
      </nav>
    </header>
  );
}
