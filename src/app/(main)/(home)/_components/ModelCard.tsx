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
 */
export default function ModelCard({ slug, href, image, imageAlt, tag, title, startLabel }: ModelCardProps) {
  return (
    <li>
      <Link href={href} data-cta={`models-${slug}`}
        className="group block text-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-burgundy">
        <div className="relative aspect-[8/9]">
          <Image src={image} alt={imageAlt} fill sizes="(min-width: 1024px) 23vw, 46vw"
            className="object-contain transition duration-[1400ms] ease-out group-hover:scale-[1.035] motion-reduce:transition-none" />
        </div>
        <p className="mt-5 text-[10.5px] tracking-[0.16em] text-ink-black/60 uppercase max-sm:tracking-[0.1em]">{tag}</p>
        <h3 className="mt-2 font-serif text-[22px] leading-tight font-normal text-ink-black sm:text-[28px]">{title}</h3>
        <span className="mt-4 inline-block border border-ink-black/30 px-4 py-2.5 text-[11px] font-medium tracking-[0.16em] text-ink-black/85 uppercase max-sm:px-3 max-sm:tracking-[0.08em] transition group-hover:border-ink-black group-hover:bg-ink-black group-hover:text-ivory">{startLabel}</span>
      </Link>
    </li>
  );
}
