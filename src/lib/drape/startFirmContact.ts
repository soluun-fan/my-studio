import type { SelfContact } from "@/types/contact";

/** From now on edges are held off edges too, and cloth and body take turns. Every particle is looked up afresh, since edges were not listed until now. */
export function startFirmContact(contact: SelfContact): void {
  contact.isFirm = true;
  contact.near.builtAt.fill(Infinity);
}
