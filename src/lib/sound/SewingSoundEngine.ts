import type { SewingSoundName } from "@/types/sound";
import { loadSewingSounds } from "./loadSewingSounds";

/** Fades (s): a loop in or out, everything at once when the user stops or skips, the room tone in and, at the end, out. */
const LOOP_FADE = 0.1, HUSH = 0.05, AMBIENT_IN = 1, AMBIENT_OUT = 2;
/** Loudness of the room tone and the machine against the one-off sounds. */
const AMBIENT_GAIN = 0.35, LOOP_GAIN = 0.7;

type Playing = { source: AudioBufferSourceNode; gain: GainNode };

/**
 * The sounds of «Амьдаар оёх» through Web Audio (owner, 2026-12-23). The AudioContext is made on the user's click (`unlock`, browsers
 * allow sound only after one); the sounds are decoded ahead (`preload`). One room tone and one machine loop at most, each faded in
 * and out; `hush` silences all at once, so a stopped, skipped or restarted run never overlaps the next.
 */
export class SewingSoundEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private buffers: Partial<Record<SewingSoundName, AudioBuffer>> = {};
  private ambient: Playing | null = null;
  private loop: (Playing & { name: SewingSoundName }) | null = null;
  private readonly shots = new Set<Playing>();
  private isMuted = false;

  preload(): void { void loadSewingSounds().then((buffers) => { this.buffers = buffers; }); }

  /** On a click: make or wake the AudioContext. */
  unlock(): void {
    this.preload();
    if (typeof AudioContext === "undefined") return;
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.isMuted ? 0 : 1;
      this.master.connect(this.context.destination);
    }
    void this.context.resume().catch(() => undefined);
  }

  setMuted(isMuted: boolean): void {
    this.isMuted = isMuted;
    if (this.context && this.master) this.master.gain.setTargetAtTime(isMuted ? 0 : 1, this.context.currentTime, 0.03);
  }

  /** The run begins: the room tone comes in softly and loops until `finish` or `hush`. */
  begin(): void {
    if (this.ambient) return;
    this.ambient = this.start("ambient-loop", true, AMBIENT_GAIN, AMBIENT_IN);
  }

  play(name: SewingSoundName): void {
    const playing = this.start(name, false, 1, 0);
    if (!playing) return;
    this.shots.add(playing);
    playing.source.onended = () => this.shots.delete(playing);
  }

  startLoop(name: SewingSoundName): void {
    if (this.loop?.name === name) return;
    this.stopLoop();
    const playing = this.start(name, true, LOOP_GAIN, LOOP_FADE);
    this.loop = playing && { ...playing, name };
  }

  stopLoop(fade = LOOP_FADE): void {
    if (this.loop) this.fadeOut(this.loop, fade);
    this.loop = null;
  }

  get isLooping(): boolean { return this.loop !== null; }

  /** Cuts the one-off sounds and the machine at once (the user skipped on): the room tone goes on. */
  cut(): void {
    this.stopLoop(HUSH);
    this.shots.forEach((playing) => this.fadeOut(playing, HUSH));
    this.shots.clear();
  }

  /** All sewn: the finishing sound, and the room tone dies away. */
  finish(): void {
    this.stopLoop();
    this.play("finish");
    if (this.ambient) this.fadeOut(this.ambient, AMBIENT_OUT);
    this.ambient = null;
  }

  /** Stopped or restarted: everything falls silent at once. */
  hush(): void {
    this.cut();
    if (this.ambient) this.fadeOut(this.ambient, HUSH);
    this.ambient = null;
  }

  private start(name: SewingSoundName, isLooped: boolean, level: number, fadeIn: number): Playing | null {
    const buffer = this.buffers[name];
    if (!this.context || !this.master || !buffer || this.context.state !== "running") return null;
    const source = this.context.createBufferSource(), gain = this.context.createGain(), now = this.context.currentTime;
    source.buffer = buffer;
    source.loop = isLooped;
    gain.gain.setValueAtTime(fadeIn > 0 ? 0 : level, now);
    if (fadeIn > 0) gain.gain.linearRampToValueAtTime(level, now + fadeIn);
    source.connect(gain).connect(this.master);
    source.start(now);
    return { source, gain };
  }

  private fadeOut({ source, gain }: Playing, seconds: number): void {
    if (!this.context) return;
    const now = this.context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + seconds);
    try { source.stop(now + seconds + 0.01); } catch { /* already stopped */ }
  }
}
