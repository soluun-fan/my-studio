import Image from "next/image";
import Link from "next/link";
import { STYLE_PRESETS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import PincushionIcon from "./illustrations/PincushionIcon";
import ScissorsIcon from "./illustrations/ScissorsIcon";
import Sticker from "./illustrations/Sticker";
import WashiTape from "./illustrations/WashiTape";

/** Placement of each polaroid: tilt, offset and tape colour, in the same order as `STYLE_PRESETS`. */
const POLAROIDS = [
  { tilt: "-rotate-6", place: "lg:mt-6", tape: "coral" },
  { tilt: "rotate-2", place: "lg:-mt-4 lg:-ml-6 z-10", tape: "blue" },
  { tilt: "rotate-6", place: "lg:mt-8 lg:-ml-6", tape: "green" },
] as const;

/** The ready-made models as taped-on polaroids of the 3D dress form, with a few stickers; each opens the studio. */
export default function CtaModelPhotos({ presetText }: { presetText: Dictionary["studio"]["presets"] }) {
  return (
    <div className="uran light flex justify-center py-4">
      <div className="relative">
      <ul role="list" className="flex items-start">
        {STYLE_PRESETS.map((preset, index) => {
          const style = POLAROIDS[index % POLAROIDS.length];
          const label = presetText[preset.slug].label;
          return (
            <li key={preset.slug} className={`relative w-[104px] sm:w-[150px] lg:w-[170px] ${style.tilt} ${style.place}`}>
              <Link
                href={`/studio?model=${preset.slug}`}
                className="group block rounded-md bg-white p-1.5 pb-2 shadow-[0_14px_28px_-10px_rgba(0,0,0,0.5)] transition duration-300 hover:-translate-y-1.5 hover:rotate-0"
              >
                <WashiTape tone={style.tape} className="-top-3 left-1/2 w-14 -translate-x-1/2 rotate-[-4deg]" />
                <Image
                  src={`/models/${preset.slug}.jpg`}
                  alt={label}
                  width={270}
                  height={360}
                  sizes="170px"
                  className="aspect-[3/4] w-full rounded-sm object-cover"
                />
                <span className="mt-1.5 block truncate text-center text-[11px] font-medium text-ink-2">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div aria-hidden className="pointer-events-none">
        <Sticker className="absolute -top-4 -right-2 rotate-12 sm:-right-3">
          <ScissorsIcon className="size-14 sm:size-16" />
        </Sticker>
        <Sticker className="absolute -bottom-3 -left-3 -rotate-12 sm:-left-5">
          <PincushionIcon className="size-14 sm:size-16" />
        </Sticker>
      </div>
      </div>
    </div>
  );
}
