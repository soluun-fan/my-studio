/** About how wide (in font sizes) one capital letter of the pieces' bold label font is, with its letter spacing. */
const LETTER_EMS = 0.68;

/**
 * A piece's name broken into lines that fit `widthCm` at `fontSizeCm` (word by word; a word longer than the width keeps its own
 * line), so the names of narrow pieces laid side by side (facings) do not run into each other on the 2D pattern (2026-12-23).
 */
export function labelLines(text: string, widthCm: number, fontSizeCm: number): string[] {
  const fits = (line: string) => line.length * fontSizeCm * LETTER_EMS <= widthCm;
  if (fits(text)) return [text];
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && fits(`${last} ${word}`)) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}
