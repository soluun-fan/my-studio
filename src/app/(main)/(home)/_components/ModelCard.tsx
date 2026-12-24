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
  /** The flat colour behind the figure (a background class). */
  ground: string;
};

/**
 * One ready-made design as a lookbook plate: the figure on its own flat colour, then its name and the way into the studio. The picture is
 * the 3D studio's own (`public/models/cutout/<slug>.webp`, transparent, its shadow kept); re-make it when the 3D or the design changes.
 */
export default function ModelCard({ slug, href, image, imageAlt, tag, title, startLabel, ground }: ModelCardProps) {
  return (
    <li className="group/card first:col-span-2">
      <Link href={href} data-cta={`models-${slug}`} className="group flex h-full flex-col items-start text-onyx focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-onyx">
        <div className={`relative aspect-[6/7] w-full group-first/card:max-lg:aspect-square lg:group-first/card:aspect-auto lg:group-first/card:flex-1 overflow-hidden ${ground}`}>
          <Image src={image} alt={imageAlt} fill sizes="(min-width: 1024px) 24vw, 48vw"
            className="object-contain object-bottom px-2 pt-5 transition duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none" />
        </div>
        <h3 className="mt-5 font-serif text-[26px] leading-none sm:text-[30px] font-medium">{title}</h3>
        <p className="mt-2 text-[14px] text-onyx/75">{tag}</p>
        <span className="mt-3 inline-block border-b border-onyx/40 pb-0.5 text-[14px] font-medium transition group-hover:border-onyx">{startLabel}</span>
      </Link>
    </li>
  );
}
