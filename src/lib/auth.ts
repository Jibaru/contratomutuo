import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * Ensures the current Clerk user exists in the database.
 * Uses Clerk's Backend API (via currentUser()) to get user data.
 * Call this in any server component/action that needs the DB user.
 */
export async function syncUser() {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.id, clerkUser.id))
    .limit(1);

  if (existing) return existing;

  // User doesn't exist in DB yet — create them
  const email = clerkUser.emailAddresses[0]?.emailAddress ?? "";
  const fullName =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || email;

  const [created] = await db
    .insert(users)
    .values({
      id: clerkUser.id,
      email,
      fullName,
    })
    .onConflictDoUpdate({
      target: users.id,
      set: { email, updatedAt: new Date() },
    })
    .returning();

  return created;
}
