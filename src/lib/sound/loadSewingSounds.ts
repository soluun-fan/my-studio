import type { SewingSoundName } from "@/types/sound";
import { SEWING_SOUND_NAMES } from "./sewingSoundNames";
import { synthSewingSound } from "./synthSewingSound";

/** The kinds of file the owner's sounds may come as, tried in this order on the first sound only. */
const KINDS = ["mp3", "wav", "ogg", "m4a"];

let loading: Promise<Record<SewingSoundName, AudioBuffer>> | null = null;

const fetchDecoded = async (url: string): Promise<AudioBuffer | null> => {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    // Decoded ahead of the first run, without the page's own AudioContext (that may only start on a click).
    return await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await response.arrayBuffer());
  } catch {
    return null;
  }
};

/**
 * Every sound of «Амьдаар оёх», decoded once per page: the owner's files from `public/sounds/<name>.<kind>` when they are there, a
 * sound made in the browser (`synthSewingSound`) for any that is missing or unreadable. Never fails.
 */
export function loadSewingSounds(): Promise<Record<SewingSoundName, AudioBuffer>> {
  loading ??= (async () => {
    let kind: string | null = null;
    for (const tried of KINDS) {
      const response = await fetch(`/sounds/${SEWING_SOUND_NAMES[0]}.${tried}`, { method: "HEAD" }).catch(() => null);
      if (response?.ok) { kind = tried; break; }
    }
    const buffers = await Promise.all(SEWING_SOUND_NAMES.map(async (name) => (kind && (await fetchDecoded(`/sounds/${name}.${kind}`))) || synthSewingSound(name)));
    return Object.fromEntries(SEWING_SOUND_NAMES.map((name, k) => [name, buffers[k]])) as Record<SewingSoundName, AudioBuffer>;
  })();
  return loading;
}
