import { z } from "zod";

export const createContractSchema = z
  .object({
    borrowerId: z.string().min(1, "Selecciona al prestatario"),
    principalAmount: z.number().positive("El monto debe ser mayor a 0"),
    currency: z.enum(["PEN", "USD"]),
    interestRate: z.number().min(0).max(100).nullable(),
    interestType: z
      .enum(["compensatorio", "moratorio"])
      .default("compensatorio"),
    disbursementDate: z.coerce.date(),
    dueDate: z.coerce.date(),
    installments: z.number().int().min(1).max(60).default(1),
    location: z.string().default("Lima, Peru"),
    additionalClauses: z.string().max(2000).optional(),
  })
  .refine((data) => data.dueDate > data.disbursementDate, {
    message: "La fecha de vencimiento debe ser posterior al desembolso",
    path: ["dueDate"],
  });

export type CreateContractInput = z.infer<typeof createContractSchema>;
