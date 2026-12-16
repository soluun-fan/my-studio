type TrackProps = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

/**
 * Records one visitor event, with no analytics vendor: it is pushed onto `window.dataLayer` when a tag manager put one
 * there (nothing happens otherwise), and logged to the console during development.
 */
export function track(event: string, props: TrackProps = {}): void {
  if (typeof window === "undefined") return;
  window.dataLayer?.push({ event, ...props });
  // eslint-disable-next-line no-console -- development only: shows each event while building
  if (process.env.NODE_ENV === "development") console.log("[track]", event, props);
}
