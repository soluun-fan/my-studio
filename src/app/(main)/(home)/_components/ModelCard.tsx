import Image from "next/image";
import Link from "next/link";

export type ModelCardProps = {
  /** Names the card for `data-cta` (`models-<slug>`). */
  slug: string;
  href: string;
  image: string;
  imageAlt: string;
  tag: string;
  title: string;
  startLabel: string;
};

/**
 * One ready-made design: the figure alone, straight on the page, then its name and the way into the studio. The picture is the 3D studio's
 * own, with nothing behind it (`public/models/cutout/<slug>.webp`, transparent, its shadow kept); re-make it when the 3D or the design changes.
 * `isCopy`: a repeat that fills the endless row; it can be clicked, but is left out for screen readers and the keyboard.
 */
export default function ModelCard({ slug, href, image, imageAlt, tag, title, startLabel, isCopy }: ModelCardProps & { isCopy: boolean }) {
  return (
    <li aria-hidden={isCopy || undefined} className="w-[84vw] shrink-0 sm:w-[clamp(400px,36vw,680px)]">
      <Link href={href} draggable={false} tabIndex={isCopy ? -1 : undefined} data-cta={`models-${slug}`}
        className="group block text-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-burgundy">
        <div className="relative aspect-[8/9]">
          <Image src={image} alt={imageAlt} fill draggable={false} sizes="(min-width: 640px) 36vw, 84vw"
            className="object-contain transition duration-[1400ms] ease-out group-hover:scale-[1.035] motion-reduce:transition-none" />
        </div>
        <p className="mt-6 text-[11px] tracking-[0.18em] text-ink-black/60 uppercase">{tag}</p>
        <h3 className="mt-2 font-serif text-[26px] font-normal text-ink-black sm:text-[30px]">{title}</h3>
        <span className="mt-4 inline-block border border-ink-black/30 px-5 py-2.5 text-[11px] font-medium tracking-[0.2em] text-ink-black/85 uppercase transition group-hover:border-ink-black group-hover:bg-ink-black group-hover:text-ivory">{startLabel}</span>
      </Link>
    </li>
  );
}
