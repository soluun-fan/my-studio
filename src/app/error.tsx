"use client";

import ErrorScreen from "@/components/layout/ErrorScreen";

/** A page that failed to render, inside the root layout. */
export default function PageError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorScreen {...props} />;
}
