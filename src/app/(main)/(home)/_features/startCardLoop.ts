/** Speed (px/s) the cards drift left at, and how quickly (ms) they pick up, slow down and finish a step. */
const DRIFT = 63, EASE_MS = 320, GLIDE_MS = 170;
/** A press that moves less than this (px) is still a click on the card; a throw slower than this (px/s) just stops. */
const DRAG_FROM = 6;

type CardLoopOptions = { /** Cards in one set; the strip holds the set several times over. */ count: number; /** Whether it drifts by itself. */ isDrifting: boolean };

/**
 * Runs a strip of cards as an endless loop: it drifts left by itself, rests while the pointer or the keyboard is in its section, and
 * follows a mouse drag, a finger or a sideways wheel. The strip moves by `transform`, always within the second set, so there is the
 * same picture on both sides of the point where it jumps back one set. Returns `step` for the arrows and `stop`.
 */
export function startCardLoop(strip: HTMLElement, { count, isDrifting }: CardLoopOptions) {
  const section = strip.closest("section") ?? strip, listeners = new AbortController(), { signal } = listeners;
  const left = (index: number) => (strip.children[index] as HTMLElement | undefined)?.offsetLeft ?? 0;
  let set = left(count) - left(0), x = set, speed = 0, glide = 0, last = 0, frame = 0;
  let isHovered = false, isFocused = false, isSeen = false, wasDragged = false;
  let held: { id: number; from: number; at: number; time: number; isDragging: boolean } | null = null;

  const draw = (now: number) => {
    const passed = Math.min(now - last, 64);
    last = now;
    const goal = isDrifting && !isHovered && !isFocused && !held ? DRIFT : 0;
    if (!held) speed += (goal - speed) * (1 - Math.exp(-passed / EASE_MS));
    const part = glide * (1 - Math.exp(-passed / GLIDE_MS));
    glide -= part;
    x += part + (held ? 0 : (speed * passed) / 1000);
    if (set > 0) x = set + ((((x - set) % set) + set) % set);
    strip.style.transform = `translate3d(${-x}px, 0, 0)`;
    frame = isSeen ? requestAnimationFrame(draw) : 0;
  };
  const seen = new IntersectionObserver(([entry]) => {
    isSeen = entry.isIntersecting;
    if (isSeen && !frame) { last = performance.now(); frame = requestAnimationFrame(draw); }
  }, { rootMargin: "100px" });
  const size = new ResizeObserver(() => { const now = left(count) - left(0); x = set > 0 ? (x / set) * now : now; set = now; });
  seen.observe(strip);
  size.observe(strip);

  const on = <K extends keyof HTMLElementEventMap>(target: HTMLElement, type: K, run: (event: HTMLElementEventMap[K]) => void, options: AddEventListenerOptions = {}) =>
    target.addEventListener(type, run, { ...options, signal });
  on(section, "pointerenter", (event) => { isHovered = event.pointerType === "mouse"; });
  on(section, "pointerleave", () => { isHovered = false; });
  on(section, "focusin", (event) => {
    isFocused = event.target instanceof HTMLElement && event.target.matches(":focus-visible");
    const card = event.target instanceof HTMLElement && isFocused ? event.target.closest("li") : null;
    if (card && strip.contains(card)) glide = card.offsetLeft + (card.offsetLeft < x - 1 ? set : 0) - x - (strip.parentElement?.clientWidth ?? 0) * 0.1;
  });
  on(section, "focusout", () => { isFocused = false; });
  on(strip, "pointerdown", (event) => {
    wasDragged = false;
    if (event.button === 0) held = { id: event.pointerId, from: event.clientX, at: event.clientX, time: event.timeStamp, isDragging: false };
  });
  on(strip, "pointermove", (event) => {
    if (held?.id !== event.pointerId) return;
    if (!held.isDragging && Math.abs(event.clientX - held.from) < DRAG_FROM) return;
    if (!held.isDragging) { held.isDragging = wasDragged = true; strip.setPointerCapture(event.pointerId); speed = glide = 0; }
    const by = held.at - event.clientX, passed = Math.max(event.timeStamp - held.time, 1);
    x += by;
    speed += ((by / passed) * 1000 - speed) * 0.4;
    held.at = event.clientX;
    held.time = event.timeStamp;
  });
  const release = (event: PointerEvent) => {
    if (held?.isDragging && event.timeStamp - held.time > 80) speed = 0;
    held = null;
  };
  on(strip, "pointerup", release);
  on(strip, "pointercancel", release);
  on(strip, "dragstart", (event) => event.preventDefault());
  on(strip, "click", (event) => {
    if (!wasDragged) return;
    wasDragged = false;
    event.preventDefault();
    event.stopPropagation();
  }, { capture: true });
  on(strip, "wheel", (event) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    x += event.deltaX;
  }, { passive: false });

  return {
    step: (direction: 1 | -1) => { glide += direction * (left(1) - left(0)); },
    stop: () => { listeners.abort(); seen.disconnect(); size.disconnect(); cancelAnimationFrame(frame); },
  };
}
