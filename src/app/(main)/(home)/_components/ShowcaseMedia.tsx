"use client";

import Image from "next/image";
import { usePrefersReducedMotion } from "../_features/usePrefersReducedMotion";

type ShowcaseMediaProps = { image: string; alt: string; video?: string; sizes: string };

/**
 * A showcase picture that can become a film: with a `video` it plays muted, looping and inline, the picture as its poster; with
 * no video yet, or for anyone who asks for less motion, only the picture shows. Fills its (positioned) parent.
 */
export default function ShowcaseMedia({ image, alt, video, sizes }: ShowcaseMediaProps) {
  const isStill = usePrefersReducedMotion();
  if (video && !isStill) {
    return <video src={video} poster={image} aria-label={alt} muted loop playsInline autoPlay className="absolute inset-0 h-full w-full object-cover" />;
  }
  return <Image src={image} alt={alt} fill sizes={sizes} className="object-cover object-top" />;
}
