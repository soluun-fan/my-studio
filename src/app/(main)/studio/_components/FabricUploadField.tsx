import { ImageUp } from "lucide-react";
import { FABRIC_UPLOAD_LIMITS } from "@/lib/cloth/fabricUploadLimits";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricUpload } from "@/types/fabric";
import { useFabricUpload } from "../_features/useFabricUpload";
import PropertyRangeField from "./PropertyRangeField";

type FabricUploadFieldProps = { upload?: FabricUpload; onUpload: (upload: FabricUpload | undefined) => void };

const BUTTON = "flex items-center justify-center gap-2 rounded-md border border-line-strong px-3 py-2 text-[13px] font-medium text-ink hover:bg-surface-2 disabled:opacity-50";
const { widthMm } = FABRIC_UPLOAD_LIMITS;

/** A picture uploaded for the fabric shown (plan F2, CLO's texture): pick or replace it, its repeat width, relief from it, remove it. */
export default function FabricUploadField({ upload, onUpload }: FabricUploadFieldProps) {
  const t = useDictionary().properties.upload;
  const { input, open, readFile, isReading, hasFailed } = useFabricUpload(upload, onUpload);
  return (
    <div className="space-y-3">
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
        onChange={(event) => { void readFile(event.target.files?.[0]); event.target.value = ""; }} />
      {upload ? (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- a data URL picked by the user, nothing to optimise */}
          <img src={upload.image} alt={t.alt} className="size-12 shrink-0 rounded border border-line object-cover" />
          <div className="flex flex-1 flex-col gap-1.5">
            <button type="button" onClick={open} disabled={isReading} className={BUTTON}>{isReading ? t.reading : t.replace}</button>
            <button type="button" onClick={() => onUpload(undefined)} className="text-left text-[12px] text-accent-strong hover:underline">{t.remove}</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={open} disabled={isReading} className={`w-full ${BUTTON}`}>
          <ImageUp className="size-4 text-ink-2" aria-hidden />{isReading ? t.reading : t.pick}
        </button>
      )}
      {hasFailed && <p role="alert" className="text-[12px] text-bad">{t.failed}</p>}
      {upload ? (
        <>
          <PropertyRangeField label={t.width} hint={t.widthHint} value={upload.widthMm} min={widthMm.min} max={widthMm.max} step={5} unit="mm"
            isEdited={upload.widthMm !== widthMm.start} onChange={(next) => onUpload({ ...upload, widthMm: next })} />
          <label title={t.reliefHint} className="flex items-center gap-2 text-[12px] text-ink-2">
            <input type="checkbox" checked={upload.hasRelief} onChange={(event) => onUpload({ ...upload, hasRelief: event.target.checked })} className="accent-[var(--accent)]" />
            {t.relief}
          </label>
        </>
      ) : <p className="text-[11px] leading-relaxed text-ink-3">{t.hint}</p>}
    </div>
  );
}
