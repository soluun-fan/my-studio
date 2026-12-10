import { Cormorant_Garamond, JetBrains_Mono } from "next/font/google";

// Both carry Mongolian Ө ө Ү ү (cyrillic-ext); checked against the font files on 2026-12-10.
const display = Cormorant_Garamond({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});
const tech = JetBrains_Mono({ subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["400", "500"], variable: "--font-jetbrains" });

/** Class names that define the landing page's display serif and technical mono (`font-display`, `font-tech`). */
export const atelierFontClass = `${display.variable} ${tech.variable}`;
