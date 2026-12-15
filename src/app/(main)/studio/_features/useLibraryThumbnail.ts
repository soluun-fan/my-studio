"use client";

import { useEffect, useState } from "react";
import { queueThumbnail } from "./queueThumbnail";

/** A Library thumbnail (data URL) once it is made, by `key`; null while it is coming; "failed" when it could not be made. */
export function useLibraryThumbnail(key: string | null, make: () => Promise<string>): string | null | "failed" {
  const [shown, setShown] = useState<{ key: string; url: string | "failed" } | null>(null);
  useEffect(() => {
    if (!key) return;
    let isCurrent = true;
    queueThumbnail(key, make).then(
      (url) => { if (isCurrent) setShown({ key, url }); },
      () => { if (isCurrent) setShown({ key, url: "failed" }); },
    );
    return () => { isCurrent = false; };
    // `make` is rebuilt every render; `key` says all that it draws.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return shown?.key === key ? shown.url : null;
}
