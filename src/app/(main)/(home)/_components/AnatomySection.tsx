"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/types/i18n";
import type { DeelShapes } from "../_features/deelShapes";
import AnatomyDrawing from "./AnatomyDrawing";
import DisplayTitle from "./DisplayTitle";
import Kicker from "./Kicker";

type AnatomySectionProps = { text: Dictionary["homeStory"]["anatomy"]; shapes: DeelShapes; openLabel: string };

/** Anatomy of the deel: choose a part, read what the source says about it, see it lit on the real pattern. */
export default function AnatomySection({ text, shapes, openLabel }: AnatomySectionProps) {
  const [active, setActive] = useState(text.parts[0].id);
  const current = text.parts.find((part) => part.id === active) ?? text.parts[0];

  return (
    <section id="anatomy" aria-labelledby="anatomy-title" className="scroll-mt-16">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Kicker>{text.kicker}</Kicker>
            <DisplayTitle
              id="anatomy-title"
              title={text.title}
              accent={text.titleAccent}
              className="mt-6 text-[clamp(44px,6vw,96px)] leading-[0.92]"
            />
          </div>
          <div className="lg:col-span-5 lg:col-start-1">
            <p className="max-w-[44ch] text-[16px] leading-relaxed text-ink-2">{text.lead}</p>
            <Link
              href="/studio?garment=deel"
              className="mt-5 inline-flex border-b border-ink-3 pb-0.5 text-[14.5px] font-medium text-ink transition hover:border-accent hover:text-accent"
            >
              {openLabel}{" "}
              <span aria-hidden className="ml-2">
                →
              </span>
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <div className="lg:sticky lg:top-24 lg:col-span-7 lg:self-start">
            <AnatomyDrawing shapes={shapes} active={active} label={current.name} />
          </div>
          <div className="lg:col-span-5 lg:self-start lg:rounded-3xl lg:bg-[color-mix(in_oklab,var(--paper-2)_82%,transparent)] lg:p-8 lg:shadow-[0_20px_60px_-30px_rgba(40,25,10,0.35)] lg:backdrop-blur-md">
            <ul className="border-t border-ink">
              {text.parts.map((part) => {
                const isActive = part.id === active;
                return (
                  <li key={part.id} className="border-b border-line">
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActive(part.id)}
                      onMouseEnter={() => setActive(part.id)}
                      className="flex w-full items-baseline justify-between gap-4 py-4 text-left"
                    >
                      <span
                        className={`font-display text-[clamp(24px,2.4vw,32px)] leading-tight transition ${isActive ? "text-accent italic" : "text-ink hover:text-accent"}`}
                      >
                        {part.name}
                      </span>
                      <span className="shrink-0 font-tech text-[12px] text-ink-3">{part.step}</span>
                    </button>
                    {isActive && <p className="max-w-[46ch] pb-5 text-[15px] leading-relaxed text-ink-2">{part.text}</p>}
                  </li>
                );
              })}
            </ul>
            <p className="mt-8 max-w-[48ch] border-l-2 border-gold pl-4 text-[14px] leading-relaxed text-ink-2">{text.notCovered}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
