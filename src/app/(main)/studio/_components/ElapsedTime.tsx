"use client";

import { useEffect, useState } from "react";

/** Minutes and seconds since it appeared ("0:42"), so a long wait (a drape takes up to a minute or two) visibly moves on. */
export default function ElapsedTime() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className="ml-1.5 tabular-nums text-ink-3" aria-hidden>{`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}</span>;
}
