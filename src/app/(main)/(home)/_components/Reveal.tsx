"use client";

import type { ReactNode } from "react";
import { useInView } from "../_features/useInView";

type RevealProps = { children: ReactNode; className?: string; threshold?: number };

export default function Reveal({ children, className = "", threshold = 0.2 }: RevealProps) {
  const { observe, shown } = useInView<HTMLDivElement>(threshold);
  return (
    <div ref={observe} data-shown={shown} className={className}>
      {children}
    </div>
  );
}
