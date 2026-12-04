import type { Dictionary } from "@/types/i18n";
import ChatBubbleIcon from "./illustrations/ChatBubbleIcon";
import DressFormIcon from "./illustrations/DressFormIcon";
import EnvelopeIcon from "./illustrations/EnvelopeIcon";
import PatternPaperIcon from "./illustrations/PatternPaperIcon";
import StitchBadgeIcon from "./illustrations/StitchBadgeIcon";
import Sticker from "./illustrations/Sticker";
import TapeMeasureIcon from "./illustrations/TapeMeasureIcon";
import TornEdge from "./illustrations/TornEdge";
import WashiTape from "./illustrations/WashiTape";
import SectionHeading from "./SectionHeading";

/** One illustration per feature, in the same order as `home.features.items`. */
const ICONS = [DressFormIcon, TapeMeasureIcon, ChatBubbleIcon, PatternPaperIcon, StitchBadgeIcon, EnvelopeIcon];
const TILTS = ["-rotate-1", "rotate-[0.8deg]", "-rotate-[0.5deg]", "rotate-[0.6deg]", "-rotate-[1.2deg]", "rotate-[0.4deg]"];
const TAPES = ["coral", "blue", "green"] as const;

/** Gingham tablecloth with torn edges; each feature is a paper note taped onto it. */
const GINGHAM = {
  backgroundColor: "var(--accent-soft)",
  backgroundImage:
    "linear-gradient(90deg, color-mix(in srgb, var(--accent) 22%, transparent) 50%, transparent 50%), linear-gradient(color-mix(in srgb, var(--accent) 22%, transparent) 50%, transparent 50%)",
  backgroundSize: "36px 36px",
};

export default function FeatureGrid({ text }: { text: Dictionary["home"]["features"] }) {
  return (
    <section id="features" className="relative scroll-mt-20 py-24" style={GINGHAM}>
      <TornEdge side="top" />
      <TornEdge side="bottom" />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        <div className="relative mx-auto w-fit max-w-[44rem] -rotate-[0.6deg] rounded-lg bg-surface px-8 py-8 shadow-[0_14px_30px_-16px_rgb(16_24_40/0.4)] sm:px-12">
          <WashiTape tone="blue" className="-top-3 left-1/2 -translate-x-1/2 rotate-[-3deg]" />
          <SectionHeading eyebrow={text.eyebrow} title={text.title} lead={text.lead} align="center" />
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" role="list">
          {text.items.map((item, index) => {
            const Icon = ICONS[index] ?? DressFormIcon;
            return (
              <li
                key={item.title}
                className={`relative rounded-lg bg-surface p-7 pt-9 shadow-[0_14px_30px_-16px_rgb(16_24_40/0.4)] transition duration-300 hover:-translate-y-1 hover:rotate-0 ${TILTS[index % TILTS.length]}`}
              >
                <WashiTape tone={TAPES[index % TAPES.length]} className="-top-3 left-1/2 w-20 -translate-x-1/2 rotate-[4deg]" />
                <Sticker className="-rotate-6">
                  <Icon className="size-20" />
                </Sticker>
                <h3 className="mt-4 text-[17px] font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{item.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
