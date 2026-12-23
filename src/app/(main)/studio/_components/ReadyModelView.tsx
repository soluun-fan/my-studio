"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";

const ReadyModelScene = dynamic(() => import("./ReadyModelScene"), { ssr: false });

/**
 * «Бэлэн загвар» (D-99): a button in the 3D window that shows the owner's finished хантааз model over it, labelled as a model and
 * not the simulation's result, and goes back to the sewn garment.
 */
export default function ReadyModelView() {
  const t = useDictionary().studio.viewer.readyModel;
  const [isShown, setIsShown] = useState(false);
  return (
    <>
      {isShown && (
        <div className="absolute inset-0 z-20">
          <ReadyModelScene />
          <p role="note" className="absolute inset-x-3 top-3 mx-auto w-fit max-w-[calc(100%-1.5rem)] rounded-full border border-line bg-surface/95 px-3 py-1 text-center text-[13px] font-medium text-ink shadow">
            {t.note}
          </p>
        </div>
      )}
      <button
        type="button"
        aria-pressed={isShown}
        onClick={() => setIsShown((shown) => !shown)}
        className="absolute right-3 bottom-3 z-30 min-h-9 rounded-md border border-line bg-surface/95 px-3 text-[13px] font-semibold text-ink shadow hover:bg-surface-2"
      >
        {isShown ? t.back : t.show}
      </button>
    </>
  );
}
