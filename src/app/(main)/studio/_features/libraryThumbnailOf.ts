"use client";

import { requestWearer } from "@/lib/garment/requestWearer";
import type { DrapeRequest } from "@/types/drape";
import { fetchDrapedGarment } from "./fetchDrapedGarment";
import { fetchMannequin } from "./fetchMannequin";
import { renderLibraryThumbnail } from "./renderLibraryThumbnail";

/**
 * What a Library card shows: `request` draped by the server on the mannequin it asks for (`withGarment`), or that mannequin
 * alone (avatars, poses). Returns the thumbnail's key and how to make it.
 */
export function libraryThumbnailOf(request: DrapeRequest, colour: string, withGarment: boolean) {
  const key = JSON.stringify({ request, colour, withGarment });
  const make = async () => {
    const body = await fetchMannequin(requestWearer(request));
    const garment = withGarment ? await fetchDrapedGarment(request, new AbortController().signal, "thumbnail") : null;
    return renderLibraryThumbnail(body, garment, colour);
  };
  return { key, make };
}
