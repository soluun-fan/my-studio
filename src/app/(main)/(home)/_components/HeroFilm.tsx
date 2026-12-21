"use client";

import { Pause, Play } from "lucide-react";
import { useFilm } from "../_features/useFilm";

type HeroFilmProps = { text: { video: string; videoSmall: string; poster: string; videoAlt: string; pause: string; play: string } };

/** The film of Uran Studio at work, recorded in the studio itself. Fills its (positioned) parent; phones get their own 4:5 cut of it. */
export default function HeroFilm({ text }: HeroFilmProps) {
  const { ref, isPlaying, toggle, events } = useFilm();
  return (
    <>
      <video ref={ref} poster={text.poster} aria-label={text.videoAlt} muted loop playsInline preload="auto" {...events}
        className="absolute inset-0 size-full object-cover md:object-top">
        <source media="(max-width: 767px)" src={text.videoSmall} type="video/mp4" />
        <source src={text.video} type="video/mp4" />
      </video>
      <button type="button" onClick={toggle} aria-label={isPlaying ? text.pause : text.play}
        className="absolute top-20 right-4 z-10 flex size-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/80 sm:right-8 md:top-auto md:bottom-8">
        {isPlaying ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
      </button>
    </>
  );
}
