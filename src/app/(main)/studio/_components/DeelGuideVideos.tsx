import { PlayCircle } from "lucide-react";

type GuideVideo = { title: string; by: string; url: string };
type DeelGuideVideosProps = { title: string; videos: readonly GuideVideo[] };

/** The lessons a guide tab was written from, opened on YouTube in a new tab. */
export default function DeelGuideVideos({ title, videos }: DeelGuideVideosProps) {
  return (
    <section className="rounded-xl border border-line bg-surface-2 p-3">
      <h3 className="text-[12px] font-semibold tracking-wide text-ink-2 uppercase">{title}</h3>
      <ul className="mt-2 space-y-1.5">
        {videos.map((video) => (
          <li key={video.url}>
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-2 rounded-lg p-1.5 hover:bg-surface-3"
            >
              <PlayCircle aria-hidden className="mt-0.5 size-5 shrink-0 text-accent-strong" strokeWidth={1.6} />
              <span>
                <span className="block text-[13.5px] font-medium text-ink group-hover:underline">{video.title}</span>
                <span className="block text-[12px] text-ink-3">{video.by} · YouTube</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
