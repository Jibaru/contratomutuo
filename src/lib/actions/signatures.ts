"use server";

import { auth } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { contracts, signatures, users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { signContractSchema } from "@/lib/validations/signature";
import { DECLARATION_TEXT_LENDER, DECLARATION_TEXT_BORROWER } from "@/lib/validations/signature";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

type SignatureState = {
  success?: boolean;
  error?: string;
  errors?: Record<string, string>;
} | null;

export async function signContract(
  _prevState: SignatureState,
  formData: FormData
): Promise<SignatureState> {
  const { userId } = await auth();
  if (!userId) return { error: "No autenticado" };

  const rawData = {
    contractId: formData.get("contractId") as string,
    signedName: formData.get("signedName") as string,
    dniAtSigning: formData.get("dniAtSigning") as string,
    declarationAccepted: formData.get("declarationAccepted") === "true",
  };

  const parsed = signContractSchema.safeParse(rawData);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const errors: Record<string, string> = {};
    for (const [key, msgs] of Object.entries(fieldErrors)) {
      if (msgs?.[0]) errors[key] = msgs[0];
    }
    return { errors };
  }

  const { contractId, signedName, dniAtSigning } = parsed.data;

  // Get contract
  const [contract] = await db
    .select()
    .from(contracts)
    .where(eq(contracts.id, contractId))
    .limit(1);

  if (!contract) return { error: "Contrato no encontrado" };
  if (contract.status !== "pending_signatures") {
    return { error: "El contrato no esta pendiente de firmas" };
  }

  // Determine role
  let role: "lender" | "borrower";
  if (contract.lenderId === userId) {
    role = "lender";
  } else if (contract.borrowerId === userId) {
    role = "borrower";
  } else {
    return { error: "No eres parte de este contrato" };
  }

  // Check not already signed
  const [existing] = await db
    .select()
    .from(signatures)
    .where(
      and(eq(signatures.contractId, contractId), eq(signatures.userId, userId))
    )
    .limit(1);

  if (existing) return { error: "Ya firmaste este contrato" };

  // Verify user has profile complete
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user?.dni) return { error: "Debes completar tu perfil (DNI) antes de firmar" };

  // Verify signed name matches profile
  if (signedName.toLowerCase() !== user.fullName.toLowerCase()) {
    return {
      errors: {
        signedName: "El nombre firmado debe coincidir con tu perfil",
      },
    };
  }

  // Capture IP and user agent server-side
  const headersList = await headers();
  const ipAddress =
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headersList.get("x-real-ip") ??
    "unknown";
  const userAgent = headersList.get("user-agent") ?? "unknown";

  // Declaration text
  const declarationOfIntent =
    role === "lender" ? DECLARATION_TEXT_LENDER : DECLARATION_TEXT_BORROWER;

  // Create signature
  await db.insert(signatures).values({
    contractId,
    userId,
    role,
    signedName,
    dniAtSigning,
    ipAddress,
    userAgent,
    declarationOfIntent,
  });

  // Check if both parties have signed
  const allSignatures = await db
    .select()
    .from(signatures)
    .where(eq(signatures.contractId, contractId));

  const hasLenderSig = allSignatures.some((s) => s.role === "lender");
  const hasBorrowerSig = allSignatures.some((s) => s.role === "borrower");

  if (hasLenderSig && hasBorrowerSig) {
    await db
      .update(contracts)
      .set({ status: "active", updatedAt: new Date() })
      .where(eq(contracts.id, contractId));
  }

  revalidatePath(`/contracts/${contractId}`);
  redirect(`/contracts/${contractId}`);
}
