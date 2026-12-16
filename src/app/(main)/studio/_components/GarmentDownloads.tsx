import { Box, Download, ImageDown, RotateCw } from "lucide-react";
import { useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { downloadFile } from "@/lib/projects/downloadFile";
import type { DrapedGarment } from "@/types/drape";
import type { FabricDye } from "@/types/fabric";
import { garmentFileName } from "../_features/garmentFileName";
import { garmentGlb } from "../_features/garmentGlb";

type GarmentDownloadsProps = { garment: DrapedGarment; dye: FabricDye; name: string; hasFailed: boolean; isFilming: boolean; /** Below the picker of what is worn underneath, which tops have. */ isLow: boolean; onPicture: () => void; onFilm: () => void; /** The .obj and its .mtl. */ onObj: () => void };

const item = "flex w-full items-start gap-2.5 rounded px-2.5 py-2 text-left hover:bg-surface-2";

/**
 * One "Save" button that opens a short menu, so the garment stays clear: a picture of the view (.png), a film of it going once round
 * (turntable), or a 3D file other programs open (.glb, or .obj with its .mtl).
 */
export default function GarmentDownloads({ garment, dye, name, hasFailed, isFilming, isLow, onPicture, onFilm, onObj }: GarmentDownloadsProps) {
  const t = useDictionary().studio3d.download;
  const [isOpen, setIsOpen] = useState(false);
  const [hasModelFailed, setHasModelFailed] = useState(false);
  const saveModel = async () => {
    try {
      downloadFile(await garmentGlb(garment, dye, name), garmentFileName(name, "glb"), "model/gltf-binary");
      setHasModelFailed(false);
    } catch {
      setHasModelFailed(true);
    }
  };
  const choices = [
    { icon: ImageDown, label: t.picture, hint: t.pictureHint, run: onPicture },
    { icon: RotateCw, label: t.turntable, hint: t.turntableHint, run: onFilm },
    { icon: Box, label: t.label, hint: t.hint, run: saveModel },
    { icon: Box, label: t.obj, hint: t.objHint, run: onObj },
  ];
  return (
    <div className={`absolute ${isLow ? "top-28" : "top-16"} right-3 z-10 flex flex-col items-end gap-1 max-md:top-auto max-md:right-2 max-md:bottom-2 max-md:flex-col-reverse`}>
      <button type="button" onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen} disabled={isFilming} title={isFilming ? t.filming : t.save}
        className="flex h-9 items-center gap-2 rounded-md border border-line bg-surface/90 px-3 text-[12px] font-semibold text-ink backdrop-blur transition hover:bg-surface-2 disabled:opacity-70 max-md:size-11 max-md:justify-center max-md:px-0">
        {isFilming ? <RotateCw className="size-4 animate-spin" aria-hidden /> : <Download className="size-4" aria-hidden />}
        <span className="max-md:sr-only">{isFilming ? t.filming : t.save}</span>
      </button>
      {isOpen && (
        <ul className="w-64 rounded-md border border-line bg-surface/95 p-1 text-[12px] shadow-sm backdrop-blur">
          {choices.map(({ icon: Icon, label, hint, run }) => (
            <li key={label}>
              <button type="button" className={item} onClick={() => { setIsOpen(false); run(); }}>
                <Icon className="mt-0.5 size-4 shrink-0 text-ink-2" aria-hidden />
                <span><span className="block font-semibold text-ink">{label}</span><span className="block text-ink-3">{hint}</span></span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {(hasFailed || hasModelFailed) && <p role="alert" className="rounded-md border border-line bg-surface/90 px-2 py-1 text-[12px] text-bad">{t.failed}</p>}
    </div>
  );
}
