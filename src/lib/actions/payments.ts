"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { contracts, payments } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const createPaymentSchema = z.object({
  contractId: z.string().uuid(),
  amount: z.number().positive("El monto debe ser mayor a 0"),
  installmentNumber: z.number().int().min(1).nullable(),
  paymentDate: z.coerce.date(),
  paymentMethod: z.string().min(1, "Indica el metodo de pago"),
  note: z.string().max(500).optional(),
  fileKey: z.string().min(1, "Debes subir un comprobante"),
  fileName: z.string().min(1),
  fileType: z.string().min(1),
});

type PaymentState = {
  success?: boolean;
  error?: string;
  errors?: Record<string, string>;
} | null;

export async function createPayment(
  _prevState: PaymentState,
  formData: FormData
): Promise<PaymentState> {
  const { userId } = await auth();
  if (!userId) return { error: "No autenticado" };

  const rawData = {
    contractId: formData.get("contractId") as string,
    amount: parseFloat(formData.get("amount") as string),
    installmentNumber: formData.get("installmentNumber")
      ? parseInt(formData.get("installmentNumber") as string)
      : null,
    paymentDate: formData.get("paymentDate") as string,
    paymentMethod: formData.get("paymentMethod") as string,
    note: (formData.get("note") as string) || undefined,
    fileKey: formData.get("fileKey") as string,
    fileName: formData.get("fileName") as string,
    fileType: formData.get("fileType") as string,
  };

  const parsed = createPaymentSchema.safeParse(rawData);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const errors: Record<string, string> = {};
    for (const [key, msgs] of Object.entries(fieldErrors)) {
      if (msgs?.[0]) errors[key] = msgs[0];
    }
    return { errors };
  }

  const data = parsed.data;

  // Verify contract exists and user is a party
  const [contract] = await db
    .select()
    .from(contracts)
    .where(eq(contracts.id, data.contractId))
    .limit(1);

  if (!contract) return { error: "Contrato no encontrado" };
  if (contract.lenderId !== userId && contract.borrowerId !== userId) {
    return { error: "No eres parte de este contrato" };
  }
  if (contract.status !== "active") {
    return { error: "El contrato no esta activo" };
  }

  await db.insert(payments).values({
    contractId: data.contractId,
    amount: data.amount.toString(),
    installmentNumber: data.installmentNumber,
    paymentDate: data.paymentDate,
    paymentMethod: data.paymentMethod,
    note: data.note ?? null,
    fileKey: data.fileKey,
    fileName: data.fileName,
    fileType: data.fileType,
    status: "pending",
    uploadedBy: userId,
  });

  revalidatePath(`/contracts/${data.contractId}/payments`);
  revalidatePath(`/contracts/${data.contractId}`);
  return { success: true };
}

export async function confirmPayment(paymentId: string) {
  const { userId } = await auth();
  if (!userId) return { error: "No autenticado" };

  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.id, paymentId))
    .limit(1);

  if (!payment) return { error: "Pago no encontrado" };

  // Only lender can confirm
  const [contract] = await db
    .select()
    .from(contracts)
    .where(eq(contracts.id, payment.contractId))
    .limit(1);

  if (!contract) return { error: "Contrato no encontrado" };
  if (contract.lenderId !== userId) {
    return { error: "Solo el prestamista puede confirmar pagos" };
  }

  await db
    .update(payments)
    .set({
      status: "confirmed",
      confirmedBy: userId,
      confirmedAt: new Date(),
    })
    .where(eq(payments.id, paymentId));

  // Check if contract is fully paid
  const allPayments = await db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.contractId, contract.id),
        eq(payments.status, "confirmed")
      )
    );

  // Include the just-confirmed payment
  const totalPaid = allPayments.reduce(
    (sum, p) => sum + parseFloat(p.amount),
    parseFloat(payment.amount)
  );

  if (totalPaid >= parseFloat(contract.principalAmount)) {
    await db
      .update(contracts)
      .set({ status: "completed", updatedAt: new Date() })
      .where(eq(contracts.id, contract.id));
  }

  revalidatePath(`/contracts/${contract.id}/payments`);
  revalidatePath(`/contracts/${contract.id}`);
  return { success: true };
}

export async function rejectPayment(paymentId: string) {
  const { userId } = await auth();
  if (!userId) return { error: "No autenticado" };

  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.id, paymentId))
    .limit(1);

  if (!payment) return { error: "Pago no encontrado" };

  const [contract] = await db
    .select()
    .from(contracts)
    .where(eq(contracts.id, payment.contractId))
    .limit(1);

  if (!contract) return { error: "Contrato no encontrado" };
  if (contract.lenderId !== userId) {
    return { error: "Solo el prestamista puede rechazar pagos" };
  }

  await db
    .update(payments)
    .set({ status: "rejected" })
    .where(eq(payments.id, paymentId));

  revalidatePath(`/contracts/${contract.id}/payments`);
  return { success: true };
}
