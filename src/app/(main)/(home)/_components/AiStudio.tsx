import type { Dictionary } from "@/types/i18n";
import DeelPhotoCard from "./DeelPhotoCard";
import DisplayTitle from "./DisplayTitle";
import Kicker from "./Kicker";

type AiStudioProps = {
  text: Dictionary["homeCatalog"]["ai"];
  photo: Dictionary["deelPhoto"];
};

export default function AiStudio({ text, photo }: AiStudioProps) {
  return (
    <section id="ai" aria-labelledby="ai-title" className="scroll-mt-16">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 sm:px-8 lg:grid-cols-12 lg:items-center lg:py-28">
        <div className="lg:col-span-5">
          <Kicker>{text.kicker}</Kicker>
          <DisplayTitle
            id="ai-title"
            title={text.title}
            accent={text.titleAccent}
            stacked
            className="mt-6 text-[clamp(42px,5.4vw,88px)] leading-[0.94]"
          />
          <p className="mt-8 max-w-[44ch] text-[16px] leading-relaxed text-ink-2">{text.body}</p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <DeelPhotoCard text={photo} />
        </div>
      </div>
    </section>
  );
}
