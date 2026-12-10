import { STUDIO_PHOTO_KEY } from "./studioPhotoKey";

/** Leaves the (already downscaled) photo in this tab's storage for the studio. False when the browser will not keep it. */
export async function keepStudioPhoto(photo: Blob): Promise<boolean> {
  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => (typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Not a data URL")));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(photo);
    });
    sessionStorage.setItem(STUDIO_PHOTO_KEY, dataUrl);
    return true;
  } catch {
    return false;
  }
}
