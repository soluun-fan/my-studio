import Image from "next/image";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/types/i18n";
import { HISTORY_PHOTOS } from "../_features/historyPhotos";
import DisplayTitle from "./DisplayTitle";
import Kicker from "./Kicker";
import Reveal from "./Reveal";

type HistoryBannerProps = { text: Dictionary["deelHistory"] };

const delay = (seconds: number) => ({ "--delay": `${seconds}s` }) as CSSProperties;

/** Opening of the deel history: Naadam horsemen drifting slowly behind the title, darkened to the left, the words rising in. */
export default function HistoryBanner({ text }: HistoryBannerProps) {
  const { banner } = HISTORY_PHOTOS;
  return (
    <div className="night relative isolate overflow-hidden bg-[#061a32]">
      <Image src={banner.src} alt={text.bannerAlt} fill sizes="100vw" className="ken-burns -z-10 object-cover object-[55%_60%]" />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#061a32_0%,rgba(6,26,50,0.9)_28%,rgba(6,26,50,0.45)_60%,rgba(6,26,50,0.15)_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(6,26,50,0.6)_0%,transparent_30%,transparent_65%,rgba(6,26,50,0.85)_100%)]"
      />
      <Reveal
        threshold={0.3}
        className="mx-auto flex min-h-[560px] max-w-[1440px] flex-col justify-end px-4 py-16 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:justify-center lg:py-24"
      >
        <div className="max-w-[640px]">
          <div className="fade-in" style={delay(0.1)}>
            <Kicker className="text-gold">{text.kicker}</Kicker>
          </div>
          <div className="fade-in" style={delay(0.3)}>
            <DisplayTitle
              id="history-title"
              title={text.title}
              accent={text.titleAccent}
              stacked
              className="mt-6 text-[clamp(48px,6.4vw,104px)] leading-[0.92]"
            />
          </div>
          <p className="fade-in mt-8 max-w-[46ch] text-[16.5px] leading-relaxed text-pretty text-ink-2" style={delay(0.55)}>
            {text.body}
          </p>
        </div>
      </Reveal>
    </div>
  );
}
