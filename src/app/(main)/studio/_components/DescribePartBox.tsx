"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { AI_SETTINGS } from "@/lib/ai/aiSettings";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useDescribeParts } from "../_features/useDescribeParts";
import { useShape } from "../_features/useShape";

/** The Parts tray's describe-it box (D-67): type a part ("a big sailor collar"), and it is sewn on, ready to pull into shape. */
export default function DescribePartBox() {
  const shape = useShape(), t = useDictionary().shaping.describe, [text, setText] = useState("");
  const { state, send } = useDescribeParts((parts) => shape?.addDescribed(parts) ?? 0);
  if (!shape) return null;
  const isWorking = state.status === "working";
  const said = state.status === "said" ? (state.say === "not_configured" || state.say === "busy" || state.say === "failed" ? t.errors[state.say] : t[state.say]) : null;
  const isBad = state.status === "said" && state.say !== "added";
  return (
    <form className="flex flex-col gap-1.5" onSubmit={(event) => { event.preventDefault(); void send(text); }}>
      <label htmlFor="describe-part" className="text-[12px] font-medium text-ink-2">{t.label}</label>
      <div className="flex gap-1.5">
        <input id="describe-part" value={text} maxLength={AI_SETTINGS.describeMaxChars} placeholder={t.placeholder} onChange={(event) => setText(event.target.value)}
          className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface-2 px-2.5 text-[12.5px] text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none" />
        <button type="submit" disabled={isWorking || !text.trim()} className="flex h-9 items-center gap-1 rounded-lg bg-accent px-3 text-[12.5px] font-semibold text-accent-ink transition enabled:hover:opacity-90 disabled:opacity-50">
          <Sparkles className="size-3.5" aria-hidden />{t.send}
        </button>
      </div>
      <p aria-live="polite" className={`min-h-4 text-[12px] leading-snug ${isBad ? "text-warn" : "text-ink-3"}`}>{isWorking ? t.working : said}</p>
    </form>
  );
}
