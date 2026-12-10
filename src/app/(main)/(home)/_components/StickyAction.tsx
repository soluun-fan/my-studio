"use client";

import { useEffect, useState } from "react";
import PrimaryAction from "./PrimaryAction";

const SHOW_AFTER = 0.6;

export default function StickyAction({ label }: { label: string }) {
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const update = () => setIsShown(window.scrollY > window.innerHeight * SHOW_AFTER);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div
      inert={!isShown}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm transition duration-300 sm:hidden ${isShown ? "translate-y-0" : "translate-y-full"}`}
    >
      <PrimaryAction label={label} tone="ink" className="w-full" />
    </div>
  );
}
