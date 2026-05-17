import { z } from "zod";

export const signContractSchema = z.object({
  contractId: z.string().uuid(),
  signedName: z.string().min(3, "Ingresa tu nombre completo"),
  dniAtSigning: z
    .string()
    .regex(/^\d{8}$/, "El DNI debe tener 8 digitos"),
  declarationAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Debes aceptar la declaracion de voluntad",
    }),
  }),
});

export type SignContractInput = z.infer<typeof signContractSchema>;

export const DECLARATION_TEXT_LENDER =
  "Declaro mi voluntad libre y expresa de suscribir este contrato de mutuo en calidad de MUTUANTE (prestamista), y confirmo que los datos consignados son veraces.";

export const DECLARATION_TEXT_BORROWER =
  "Declaro mi voluntad libre y expresa de suscribir este contrato de mutuo en calidad de MUTUATARIO (prestatario), y confirmo que los datos consignados son veraces.";
