import Image from "next/image";
import { MADE_WITH_URAN, type MadeWithUran } from "@/data/made-with-uran";
import type { Dictionary } from "@/types/i18n";

type UranMadeGalleryProps = { text: Dictionary["home"]["made"]; items?: MadeWithUran[] };

/**
 * "Sewn with Uran": real garments, each as its 3D render beside the photo of the sewn piece, with the sewer's name, city and
 * words. Shows nothing at all until there is a first real one (`src/data/made-with-uran.ts`).
 */
export default function UranMadeGallery({ text, items = MADE_WITH_URAN }: UranMadeGalleryProps) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="made-title" data-section="made" className="bg-white text-ink-black">
      <div className="mx-auto max-w-[1440px] border-t border-ink-black/10 px-5 py-20 sm:px-8">
        <h2 id="made-title" className="font-serif text-[40px] leading-[1.02] font-normal sm:text-[64px]">{text.title}</h2>
        <ul className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={`${item.name}-${item.photo.src}`}>
              <figure>
                <div className="grid grid-cols-2 gap-2">
                  {[item.render, item.photo].map((picture, index) => (
                    <div key={picture.src} className="relative aspect-[3/4] overflow-hidden bg-[#ecebe6]">
                      <Image src={picture.src} alt={picture.alt} fill sizes="(min-width: 1024px) 16vw, 50vw" className="object-cover" />
                      <span className="absolute bottom-2 left-2 bg-ink-black/75 px-2 py-0.5 text-[11px] font-medium tracking-[0.14em] uppercase text-white">
                        {index === 0 ? text.render : text.photo}
                      </span>
                    </div>
                  ))}
                </div>
                <figcaption className="mt-4">
                  <blockquote className="font-serif text-[20px] leading-snug text-ink-black/85 italic">“{item.quote}”</blockquote>
                  <p className="mt-2 text-[13px] font-semibold text-ink-black">{item.name} · <span className="font-normal text-ink-black/70">{item.city}</span></p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
