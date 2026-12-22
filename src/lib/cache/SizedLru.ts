/**
 * Texts kept by key, the least recently used forgotten first once there are more than `mostEntries` or their lengths
 * (characters, about bytes for JSON) add up to more than `mostChars`. A text longer than `mostChars` is not kept.
 */
export class SizedLru {
  private readonly texts = new Map<string, string>();
  private chars = 0;

  constructor(private readonly mostEntries: number, private readonly mostChars: number) {}

  get size() { return this.texts.size; }

  get(key: string): string | undefined {
    const text = this.texts.get(key);
    if (text === undefined) return undefined;
    this.texts.delete(key);
    this.texts.set(key, text);
    return text;
  }

  set(key: string, text: string) {
    this.delete(key);
    if (text.length > this.mostChars) return;
    this.texts.set(key, text);
    this.chars += text.length;
    for (const [oldKey] of this.texts) {
      if (this.texts.size <= this.mostEntries && this.chars <= this.mostChars) return;
      this.delete(oldKey);
    }
  }

  private delete(key: string) {
    const text = this.texts.get(key);
    if (text === undefined) return;
    this.texts.delete(key);
    this.chars -= text.length;
  }
}
