import type { SewingSoundName } from "@/types/sound";

const RATE = 44100;
const TAU = Math.PI * 2;

/** A small fixed noise source, so a made sound is the same every time. */
const noiseOf = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 31 - 1;
};

/** One sewing-machine stroke at `t` s after it began: the needle's click, the hook's low knock and the motor's hum. */
const stroke = (t: number, noise: () => number) =>
  noise() * Math.exp(-t * 900) * 0.5 + Math.sin(TAU * 95 * t) * Math.exp(-t * 40) * 0.45 + Math.sin(TAU * 1900 * t) * Math.exp(-t * 300) * 0.12;

/** Soft bell notes (Hz) one after another, `gap` s apart. */
const chime = (t: number, notes: number[], gap: number) =>
  notes.reduce((sum, hz, k) => {
    const at = t - k * gap;
    return at < 0 ? sum : sum + (Math.sin(TAU * hz * at) + 0.3 * Math.sin(TAU * hz * 2 * at)) * Math.exp(-at * 4) * 0.28;
  }, 0);

/** Each sound: how long (s) and its sample at time t. Loops are whole numbers of strokes so they repeat without a seam. */
const SOUNDS: Record<SewingSoundName, { seconds: number; sample: (t: number, noise: () => number, smooth: number) => number }> = {
  "ambient-loop": { seconds: 4, sample: (t, noise, smooth) => smooth * 0.5 + Math.sin(TAU * 55 * t) * 0.015 + noise() * 0.004 },
  "pieces-rustle": { seconds: 0.9, sample: (t, noise) => noise() * 0.35 * Math.sin(Math.PI * t / 0.9) * (0.55 + 0.45 * Math.sin(TAU * 7 * t + Math.sin(TAU * 3 * t))) },
  "thread-pull": { seconds: 0.35, sample: (t, noise) => (noise() * 0.25 + Math.sin(TAU * (500 + 2200 * t) * t) * 0.18) * Math.sin(Math.PI * t / 0.35) },
  "sew-loop-slow": { seconds: 1, sample: (t, noise) => stroke(t % (1 / 6), noise) + Math.sin(TAU * 120 * t) * 0.05 },
  "sew-loop-fast": { seconds: 1, sample: (t, noise) => stroke(t % (1 / 12), noise) * 0.8 + Math.sin(TAU * 180 * t) * 0.05 },
  "step-done": { seconds: 0.8, sample: (t) => chime(t, [880, 1318.5], 0.12) },
  "button-snap": { seconds: 0.15, sample: (t, noise) => noise() * Math.exp(-t * 700) * 0.6 + Math.sin(TAU * 2400 * t) * Math.exp(-t * 60) * 0.25 },
  finish: { seconds: 1.8, sample: (t) => chime(t, [523.3, 659.3, 784, 1046.5], 0.14) },
};

/**
 * A sound of «Амьдаар оёх» made here, for when its file is not in `public/sounds/` (owner's files, 2026-12-23, not delivered yet).
 * The room tone is brown noise, faded into itself at its ends so it loops without a click.
 */
export function synthSewingSound(name: SewingSoundName): AudioBuffer {
  const { seconds, sample } = SOUNDS[name];
  const length = Math.round(seconds * RATE), buffer = new AudioBuffer({ length, sampleRate: RATE, numberOfChannels: 1 });
  const data = buffer.getChannelData(0), noise = noiseOf(name.length * 7919);
  let smooth = 0;
  for (let i = 0; i < length; i++) {
    smooth = smooth * 0.985 + noise() * 0.015;
    data[i] = sample(i / RATE, noise, smooth * 6);
  }
  if (name === "ambient-loop") {
    // The last half second is laid over the first, and cut off: the loop's end runs on into its start.
    const fade = Math.round(0.5 * RATE), looped = new AudioBuffer({ length: length - fade, sampleRate: RATE, numberOfChannels: 1 });
    const out = looped.getChannelData(0);
    for (let i = 0; i < length - fade; i++) out[i] = i < fade ? data[i] * (i / fade) + data[length - fade + i] * (1 - i / fade) : data[i];
    return looped;
  }
  // Ends faded over 2 ms so a one-shot never starts or stops with a click.
  const edge = Math.round(0.002 * RATE);
  for (let i = 0; i < edge; i++) { data[i] *= i / edge; data[length - 1 - i] *= i / edge; }
  return buffer;
}
