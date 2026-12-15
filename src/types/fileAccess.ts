/**
 * The parts of the browser's File System Access API the studio uses (Chromium browsers; TypeScript's DOM types do not have
 * them yet). Elsewhere the studio downloads and uploads files instead.
 */
export type FileTypeOption = { description: string; accept: Record<string, string[]> };

export type WritableFile = { write: (data: string) => Promise<void>; close: () => Promise<void> };

export type FileHandle = { name: string; getFile: () => Promise<File>; createWritable: () => Promise<WritableFile> };

export type FileAccessWindow = Window & {
  showSaveFilePicker?: (options: { suggestedName: string; types: FileTypeOption[] }) => Promise<FileHandle>;
  showOpenFilePicker?: (options: { types: FileTypeOption[]; multiple: false }) => Promise<FileHandle[]>;
};
