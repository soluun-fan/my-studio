import type { User } from "@clerk/nextjs/server";
import type { AppUser } from "@/types/activity";

/** The account details Uran keeps of a Clerk user: primary email, name, sign-up and last-active times. */
export function appUserOf(user: User): AppUser {
  const email = user.emailAddresses.find((address) => address.id === user.primaryEmailAddressId) ?? user.emailAddresses[0];
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || null;
  return {
    id: user.id,
    email: email?.emailAddress ?? null,
    name,
    createdAt: new Date(user.createdAt),
    lastActiveAt: user.lastActiveAt ? new Date(user.lastActiveAt) : null,
  };
}
