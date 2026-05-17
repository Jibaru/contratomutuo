"use client";

import { useActionState } from "react";
import { updateProfile } from "@/lib/actions/profile";

interface ProfileFormProps {
  defaultValues: {
    fullName: string;
    dni: string;
  };
}

export function ProfileForm({ defaultValues }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(updateProfile, null);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label
          htmlFor="fullName"
          className="block text-sm font-medium text-gray-700"
        >
          Nombre completo (como aparece en tu DNI)
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          defaultValue={defaultValues.fullName}
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Juan Carlos Perez Lopez"
        />
        {state?.errors?.fullName && (
          <p className="mt-1 text-sm text-red-600">{state.errors.fullName}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="dni"
          className="block text-sm font-medium text-gray-700"
        >
          DNI (8 digitos)
        </label>
        <input
          id="dni"
          name="dni"
          type="text"
          defaultValue={defaultValues.dni}
          required
          maxLength={8}
          pattern="\d{8}"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="12345678"
        />
        {state?.errors?.dni && (
          <p className="mt-1 text-sm text-red-600">{state.errors.dni}</p>
        )}
      </div>

      {state?.success && (
        <p className="text-sm text-green-600">Perfil actualizado correctamente.</p>
      )}

      {state?.error && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
      >
        {isPending ? "Guardando..." : "Guardar perfil"}
      </button>
    </form>
  );
}
