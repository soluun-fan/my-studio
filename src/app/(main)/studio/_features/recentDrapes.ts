import { SizedLru } from "@/lib/cache/SizedLru";

/**
 * Draped garments this browser fetched lately, as the server's JSON under `drapeKeyOf`: undo, redo and switching back show
 * them without asking the server. 40 MB at most (a tee is about 1.9 MB, 4.3 MB at "fitting" quality).
 */
export const recentDrapes = new SizedLru(24, 40 * 1024 * 1024);
