"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Scissors } from "lucide-react";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import MenuBar from "@/components/workspace/MenuBar";
import type { Dictionary, Locale } from "@/types/i18n";
import type { MenuSpec } from "@/types/workspace";
import ModeSwitch, { type ModeOption } from "./ModeSwitch";

type DressMenuBarProps = {
  text: Dictionary["dress"]["workspace"];
  locale: Locale;
  modes: ModeOption[];
  currentMode: string;
  isDark: boolean;
  actions: { fit: () => void; actualSize: () => void; zoomIn: () => void; zoomOut: () => void; clearSelection: () => void; showAll: () => void; toggleTheme: () => void };
};

/** Dress studio menu bar: Project / Edit / View / Export menus, the mode switch and the language switch. */
export default function DressMenuBar({ text, locale, modes, currentMode, isDark, actions }: DressMenuBarProps) {
  const router = useRouter();
  const items = text.menuItems;
  const menus: MenuSpec[] = [
    {
      label: text.menus.project,
      items: [
        { label: items.home, onSelect: () => router.push("/") },
        { label: items.teeStudio, onSelect: () => router.push("/studio") },
      ],
    },
    {
      label: text.menus.edit,
      items: [
        { label: items.undo, shortcut: "⌘Z", disabled: true },
        { label: items.redo, shortcut: "⇧⌘Z", disabled: true },
        { label: items.clearSelection, shortcut: "Esc", separatorBefore: true, onSelect: actions.clearSelection },
        { label: items.showAll, onSelect: actions.showAll },
      ],
    },
    {
      label: text.menus.view,
      items: [
        { label: items.fit, shortcut: "F", onSelect: actions.fit },
        { label: items.actualSize, shortcut: "0", onSelect: actions.actualSize },
        { label: items.zoomIn, shortcut: "+", onSelect: actions.zoomIn },
        { label: items.zoomOut, shortcut: "−", onSelect: actions.zoomOut },
        { label: items.darkTheme, shortcut: "T", checked: isDark, separatorBefore: true, onSelect: actions.toggleTheme },
      ],
    },
    {
      label: text.menus.export,
      items: [
        { label: items.printPdf, disabled: true },
        { label: items.exportSvg, disabled: true },
      ],
    },
  ];

  const brand = (
    <Link href="/" className="mr-2 flex items-center gap-1.5 rounded px-1.5 py-1 hover:bg-surface-2">
      <Scissors className="size-4 text-accent-strong" aria-hidden />
      <span className="text-[13px] font-semibold tracking-tight">{text.brand}</span>
    </Link>
  );

  return (
    <MenuBar
      brand={brand}
      menus={menus}
      label={text.menuLabel}
      center={<ModeSwitch modes={modes} current={currentMode} label={text.menus.view} />}
      right={<LanguageSwitch locale={locale} />}
    />
  );
}
