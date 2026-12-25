"use client";

import { useSyncExternalStore } from "react";
import { inAppBrowserOf } from "./inAppBrowserOf";

/** The browser never changes under a page, so there is nothing to watch. */
const unwatched = () => () => {};

/** `inAppBrowserOf` for this browser: null on the server and in a real browser. */
export function useInAppBrowser(): "android" | "ios" | null {
  return useSyncExternalStore(unwatched, () => inAppBrowserOf(navigator.userAgent), () => null);
}
