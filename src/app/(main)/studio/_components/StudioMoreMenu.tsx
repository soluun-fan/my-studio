"use client";

import { Box, Check, FileDown, Moon, MoreHorizontal, Printer, Shapes, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { ViewMode } from "@/types/garment3d";

type StudioMoreMenuProps = {
  viewMode: ViewMode;
  onViewMode: (mode: ViewMode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onDownloadSvg: () => void;
  onPrint?: () => void;
};

/**
 * Phones only: the "⋯" button at the end of the menu bar, holding what does not fit beside undo/redo and the language switch:
 * the 3D / Pattern window, the theme, printing and the SVG download. Closes on outside click, Escape or after choosing.
 */
export default function StudioMoreMenu({ viewMode, onViewMode, isDark, onToggleTheme, onDownloadSvg, onPrint }: StudioMoreMenuProps) {
  const studio = useDictionary().studio;
  const t = studio.header;
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const close = () => setIsOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("click", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const views = [{ mode: "3d" as const, label: t.view3d, icon: Box }, { mode: "pattern" as const, label: t.viewPattern, icon: Shapes }];
  const actions = [
    { label: isDark ? t.light : t.dark, icon: isDark ? Sun : Moon, run: onToggleTheme },
    ...(onPrint ? [{ label: studio.menus.printPdf, icon: Printer, run: onPrint }] : []),
    { label: studio.menus.exportSvg, icon: FileDown, run: onDownloadSvg },
  ];
  // Phones show one window at a time: with both picked (the desktop default) it is the 3D one.
  const isShown = (mode: ViewMode) => viewMode === mode || (mode === "3d" && viewMode === "split");
  const item = "flex h-11 w-full items-center gap-2.5 px-3 text-left text-[13px] text-ink hover:bg-surface-2";

  return (
    <div className="relative md:hidden">
      <button type="button" aria-label={studio.a11y.menu} title={studio.a11y.menu} aria-haspopup="menu" aria-expanded={isOpen}
        onClick={(event) => { event.stopPropagation(); setIsOpen((open) => !open); }}
        className={`flex size-8 items-center justify-center rounded text-ink-2 ${isOpen ? "bg-surface-3 text-ink" : "hover:bg-surface-3 hover:text-ink"}`}>
        <MoreHorizontal className="size-4" aria-hidden />
      </button>
      {isOpen && (
        <ul role="menu" aria-label={studio.a11y.menu} className="absolute top-full right-0 z-50 mt-1 min-w-52 rounded-md border border-line-strong bg-surface py-1 shadow-2xl shadow-black/40">
          {views.map(({ mode, label, icon: Icon }) => (
            <li key={mode} role="none">
              <button type="button" role="menuitemradio" aria-checked={isShown(mode)} className={item} onClick={() => { onViewMode(mode); setIsOpen(false); }}>
                <Icon className="size-4 text-ink-2" aria-hidden />
                <span className="flex-1">{label}</span>
                {isShown(mode) && <Check className="size-4" aria-hidden />}
              </button>
            </li>
          ))}
          {actions.map(({ label, icon: Icon, run }, index) => (
            <li key={label} role="none" className={index === 0 ? "mt-1 border-t border-line pt-1" : ""}>
              <button type="button" role="menuitem" className={item} onClick={() => { run(); setIsOpen(false); }}>
                <Icon className="size-4 text-ink-2" aria-hidden />
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
