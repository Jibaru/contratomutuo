"use client";

import { useActionState } from "react";
import { signContract } from "@/lib/actions/signatures";
import {
  DECLARATION_TEXT_LENDER,
  DECLARATION_TEXT_BORROWER,
} from "@/lib/validations/signature";

interface SignatureFormProps {
  contractId: string;
  role: "lender" | "borrower";
}

export function SignatureForm({ contractId, role }: SignatureFormProps) {
  const [state, formAction, isPending] = useActionState(signContract, null);

  const declarationText =
    role === "lender" ? DECLARATION_TEXT_LENDER : DECLARATION_TEXT_BORROWER;

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="contractId" value={contractId} />

      {/* Role info */}
      <div className="rounded-md bg-blue-50 p-4">
        <p className="text-sm text-blue-800">
          Estas firmando como{" "}
          <strong>
            {role === "lender" ? "Mutuante (Prestamista)" : "Mutuatario (Prestatario)"}
          </strong>
        </p>
      </div>

      {/* Typed name */}
      <div>
        <label
          htmlFor="signedName"
          className="block text-sm font-medium text-gray-700"
        >
          Nombre completo (como aparece en tu DNI)
        </label>
        <input
          id="signedName"
          name="signedName"
          type="text"
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Tu nombre completo tal como esta en tu perfil"
        />
        {state?.errors?.signedName && (
          <p className="mt-1 text-sm text-red-600">{state.errors.signedName}</p>
        )}
        <p className="mt-1 text-xs text-gray-400">
          Debe coincidir exactamente con el nombre en tu perfil.
        </p>
      </div>

      {/* DNI */}
      <div>
        <label
          htmlFor="dniAtSigning"
          className="block text-sm font-medium text-gray-700"
        >
          DNI
        </label>
        <input
          id="dniAtSigning"
          name="dniAtSigning"
          type="text"
          required
          maxLength={8}
          pattern="\d{8}"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="12345678"
        />
        {state?.errors?.dniAtSigning && (
          <p className="mt-1 text-sm text-red-600">
            {state.errors.dniAtSigning}
          </p>
        )}
      </div>

      {/* Declaration of intent */}
      <div className="space-y-3">
        <div className="rounded-md border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm text-gray-700 italic">{declarationText}</p>
        </div>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="declarationAccepted"
            value="true"
            required
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-700">
            Acepto la declaracion de voluntad anterior y confirmo que los datos
            son veraces.
          </span>
        </label>
        {state?.errors?.declarationAccepted && (
          <p className="text-sm text-red-600">
            {state.errors.declarationAccepted}
          </p>
        )}
      </div>

      {/* Legal notice */}
      <div className="rounded-md bg-yellow-50 border border-yellow-200 p-4">
        <p className="text-xs text-yellow-800">
          Al firmar, se registrara automaticamente tu direccion IP, navegador y
          la fecha/hora exacta como evidencia de la firma electronica conforme a
          la Ley 27269.
        </p>
      </div>

      {state?.error && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50"
      >
        {isPending ? "Firmando..." : "Firmar contrato"}
      </button>
    </form>
  );
}
