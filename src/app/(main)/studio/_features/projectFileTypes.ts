import type { FileTypeOption } from "@/types/fileAccess";
import { PROJECT_FILE } from "./projectFileSettings";

/** The file type the save and open dialogs offer: the studio's project files. */
export const PROJECT_FILE_TYPES: FileTypeOption[] = [{ description: "Uran project", accept: { [PROJECT_FILE.mimeType]: [".json"] } }];
