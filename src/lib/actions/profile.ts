"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

import { z } from "zod";

const profileSchema = z.object({
  fullName: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  dni: z.string().regex(/^\d{8}$/, "El DNI debe tener exactamente 8 digitos"),
});

type ProfileState = {
  success?: boolean;
  error?: string;
  errors?: { fullName?: string; dni?: string };
} | null;

export async function updateProfile(
  _prevState: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  const { userId } = await auth();
  if (!userId) {
    return { error: "No autenticado" };
  }

  const rawData = {
    fullName: formData.get("fullName") as string,
    dni: formData.get("dni") as string,
  };

  const parsed = profileSchema.safeParse(rawData);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return {
      errors: {
        fullName: fieldErrors.fullName?.[0],
        dni: fieldErrors.dni?.[0],
      },
    };
  }

  await db
    .insert(users)
    .values({
      id: userId,
      email: "", // Will be filled by webhook
      fullName: parsed.data.fullName,
      dni: parsed.data.dni,
    })
    .onConflictDoUpdate({
      target: users.id,
      set: {
        fullName: parsed.data.fullName,
        dni: parsed.data.dni,
        updatedAt: new Date(),
      },
    });

  return { success: true };
}
