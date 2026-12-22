"use client";

import ErrorScreen from "@/components/layout/ErrorScreen";
import "./globals.css";

/** The root layout itself failed: this replaces it, so it brings its own `<html>` and `<body>`. */
export default function GlobalError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="mn">
      <body className="font-sans antialiased">
        <ErrorScreen {...props} />
      </body>
    </html>
  );
}
