"use client";

import type { ReactNode } from "react";
import { useRevealOnScroll } from "../_features/useRevealOnScroll";

type RevealProps = { children: ReactNode; className?: string; delayMs?: number };

/** Lets its content rise into place the first time it is scrolled into view (styles: `.reveal` in globals.css). */
export default function Reveal({ children, className = "", delayMs = 0 }: RevealProps) {
  const { isShown, ref } = useRevealOnScroll();
  return (
    <div ref={ref} data-shown={isShown} style={{ transitionDelay: `${delayMs}ms` }} className={`reveal ${className}`}>
      {children}
    </div>
  );
}
