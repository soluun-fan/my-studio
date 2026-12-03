import DressFormIcon from "./illustrations/DressFormIcon";
import WashiTape from "./illustrations/WashiTape";

/** A taped-down instant photo standing in for the garment picture the user uploads. */
export default function PhotoPolaroid({ caption }: { caption: string }) {
  return (
    <div className="relative mx-auto w-[200px] -rotate-3 rounded-sm bg-surface p-3 pb-9 shadow-[0_16px_30px_-14px_rgb(16_24_40/0.45)]">
      <WashiTape tone="coral" className="-top-3 left-1/2 w-20 -translate-x-1/2 rotate-[-4deg]" />
      <div className="dot-grid flex aspect-square items-center justify-center">
        <DressFormIcon className="size-28" />
      </div>
      <p className="absolute inset-x-3 bottom-2.5 truncate text-center text-[11.5px] text-ink-3">{caption}</p>
    </div>
  );
}
