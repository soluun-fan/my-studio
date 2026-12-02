/** Book values are in cm, the engine works in mm (docs/drafting/README.md). */
export function cm(value: number): number {
  return value * 10;
}
