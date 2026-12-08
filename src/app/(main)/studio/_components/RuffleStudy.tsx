import Link from "next/link";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useRuffleStudy } from "../_features/useRuffleStudy";
import FabricSelector from "./FabricSelector";
import GarmentPanel from "./GarmentPanel";

export default function RuffleStudy() {
  const { construction: text, material } = useDictionary().studio;
  const study = useRuffleStudy();
  return (
    <main className="uran light flex min-h-screen flex-col bg-app font-sans text-ink lg:h-screen">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-6 py-4">
        <div>
          <Link href="/studio" className="text-sm text-ink-2 underline">{text.back}</Link>
          <h1 className="mt-1 text-xl font-semibold">{text.title}</h1>
        </div>
        <div className="min-w-48">
          <p className="mb-1 text-sm text-ink-2">{material.label}</p>
          <FabricSelector value={study.material} onChange={study.setMaterial} />
        </div>
      </header>
      <div className="border-b border-line px-6 py-3 text-sm text-ink-2">
        <p>{text.description}</p>
        <p className="mt-1">{text.sample}</p>
      </div>
      <GarmentPanel {...study} construction="ruffle" />
    </main>
  );
}
