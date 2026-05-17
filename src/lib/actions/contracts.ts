"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { contracts, users } from "@/lib/db/schema";
import { eq, ne, or, desc } from "drizzle-orm";
import { createContractSchema } from "@/lib/validations/contract";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

type ContractState = {
  success?: boolean;
  error?: string;
  errors?: Record<string, string>;
} | null;

export async function createContract(
  _prevState: ContractState,
  formData: FormData
): Promise<ContractState> {
  const { userId } = await auth();
  if (!userId) return { error: "No autenticado" };

  const rawData = {
    borrowerId: formData.get("borrowerId") as string,
    principalAmount: parseFloat(formData.get("principalAmount") as string),
    currency: formData.get("currency") as string,
    interestRate: formData.get("interestRate")
      ? parseFloat(formData.get("interestRate") as string)
      : null,
    interestType: (formData.get("interestType") as string) || "compensatorio",
    disbursementDate: formData.get("disbursementDate") as string,
    dueDate: formData.get("dueDate") as string,
    installments: parseInt(formData.get("installments") as string) || 1,
    location: (formData.get("location") as string) || "Lima, Peru",
    additionalClauses: (formData.get("additionalClauses") as string) || undefined,
  };

  const parsed = createContractSchema.safeParse(rawData);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const errors: Record<string, string> = {};
    for (const [key, msgs] of Object.entries(fieldErrors)) {
      if (msgs?.[0]) errors[key] = msgs[0];
    }
    return { errors };
  }

  const data = parsed.data;

  // Verify borrower exists and is not the same user
  if (data.borrowerId === userId) {
    return { errors: { borrowerId: "No puedes prestarte a ti mismo" } };
  }

  const [borrower] = await db
    .select()
    .from(users)
    .where(eq(users.id, data.borrowerId))
    .limit(1);

  if (!borrower) {
    return { errors: { borrowerId: "El prestatario no existe en el sistema" } };
  }

  const [created] = await db
    .insert(contracts)
    .values({
      lenderId: userId,
      borrowerId: data.borrowerId,
      principalAmount: data.principalAmount.toString(),
      currency: data.currency,
      interestRate: data.interestRate?.toString() ?? null,
      interestType: data.interestType,
      disbursementDate: data.disbursementDate,
      dueDate: data.dueDate,
      installments: data.installments,
      location: data.location,
      additionalClauses: data.additionalClauses ?? null,
      status: "draft",
      createdBy: userId,
    })
    .returning({ id: contracts.id });

  revalidatePath("/contracts");
  redirect(`/contracts/${created.id}`);
}

export async function getMyContracts() {
  const { userId } = await auth();
  if (!userId) return [];

  return db
    .select()
    .from(contracts)
    .where(or(eq(contracts.lenderId, userId), eq(contracts.borrowerId, userId)))
    .orderBy(desc(contracts.createdAt));
}

export async function getContract(contractId: string) {
  const { userId } = await auth();
  if (!userId) return null;

  const [contract] = await db.query.contracts.findMany({
    where: eq(contracts.id, contractId),
    with: {
      lender: true,
      borrower: true,
      signatures: true,
      payments: true,
    },
    limit: 1,
  });

  if (!contract) return null;

  // Only allow parties to see the contract
  if (contract.lenderId !== userId && contract.borrowerId !== userId) {
    return null;
  }

  return contract;
}

export async function submitForSignatures(contractId: string) {
  const { userId } = await auth();
  if (!userId) return { error: "No autenticado" };

  const [contract] = await db
    .select()
    .from(contracts)
    .where(eq(contracts.id, contractId))
    .limit(1);

  if (!contract) return { error: "Contrato no encontrado" };
  if (contract.createdBy !== userId) return { error: "Solo el creador puede enviar a firma" };
  if (contract.status !== "draft") return { error: "El contrato no esta en borrador" };

  await db
    .update(contracts)
    .set({ status: "pending_signatures", updatedAt: new Date() })
    .where(eq(contracts.id, contractId));

  revalidatePath(`/contracts/${contractId}`);
  return { success: true };
}

export async function getAvailableUsers() {
  const { userId } = await auth();
  if (!userId) return [];

  return db
    .select({ id: users.id, fullName: users.fullName, email: users.email })
    .from(users)
    .where(ne(users.id, userId));
}
