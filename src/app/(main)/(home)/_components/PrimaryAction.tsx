import Link from "next/link";
import { PRIMARY_ACTION_HREF } from "../_features/primaryActionHref";

const TONES = {
  ink: "bg-ink text-paper hover:bg-accent",
  bone: "bg-[var(--bone)] text-[var(--night)] hover:bg-gold",
} as const;

const SIZES = {
  sm: "h-9 gap-2 px-4 text-[13px]",
  md: "h-12 gap-3 px-7 text-[15px]",
} as const;

type PrimaryActionProps = {
  label: string;
  tone: keyof typeof TONES;
  size?: keyof typeof SIZES;
  className?: string;
  onClick?: () => void;
};

export default function PrimaryAction({ label, tone, size = "md", className = "", onClick }: PrimaryActionProps) {
  return (
    <Link
      href={PRIMARY_ACTION_HREF}
      onClick={onClick}
      className={`group inline-flex items-center justify-center rounded-full font-medium transition ${TONES[tone]} ${SIZES[size]} ${className}`}
    >
      {label}
      <span aria-hidden className="transition group-hover:translate-x-0.5">→</span>
    </Link>
  );
}
