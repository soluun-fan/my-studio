"use client";

import { useStickyCta } from "../_features/useStickyCta";
import PrimaryCta from "./PrimaryCta";

/** Phones: the main call to action pinned to the bottom edge between the hero and the closing screen (clear of the home bar). */
export default function StickyCta({ label }: { label: string }) {
  const isShown = useStickyCta();
  return (
    <div
      inert={!isShown}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-charcoal/90 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur transition duration-300 motion-reduce:transition-none md:hidden ${
        isShown ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <PrimaryCta label={label} place="sticky" className="w-full" />
    </div>
  );
}
