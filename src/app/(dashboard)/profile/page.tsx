import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { ProfileForm } from "@/components/profile-form";

export default async function ProfilePage() {
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const [dbUser] = await db
    .select()
    .from(users)
    .where(eq(users.id, clerkUser.id))
    .limit(1);

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Perfil</h1>
        <p className="mt-1 text-sm text-gray-500">
          Completa tu información legal para poder firmar contratos.
        </p>
      </div>

      <ProfileForm
        defaultValues={{
          fullName: dbUser?.fullName ?? clerkUser.fullName ?? "",
          dni: dbUser?.dni ?? "",
        }}
      />
    </div>
  );
}
