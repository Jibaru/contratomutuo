"use client";

import { useActionState } from "react";
import { createContract } from "@/lib/actions/contracts";

interface ContractFormProps {
  availableUsers: { id: string; fullName: string; email: string }[];
}

export function ContractForm({ availableUsers }: ContractFormProps) {
  const [state, formAction, isPending] = useActionState(createContract, null);

  return (
    <form action={formAction} className="space-y-6">
      {/* Borrower selection */}
      <div>
        <label
          htmlFor="borrowerId"
          className="block text-sm font-medium text-gray-700"
        >
          Prestatario (quien recibe el prestamo)
        </label>
        <select
          id="borrowerId"
          name="borrowerId"
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Seleccionar persona...</option>
          {availableUsers.map((user) => (
            <option key={user.id} value={user.id}>
              {user.fullName} ({user.email})
            </option>
          ))}
        </select>
        {state?.errors?.borrowerId && (
          <p className="mt-1 text-sm text-red-600">{state.errors.borrowerId}</p>
        )}
      </div>

      {/* Amount and currency */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <label
            htmlFor="principalAmount"
            className="block text-sm font-medium text-gray-700"
          >
            Monto del prestamo
          </label>
          <input
            id="principalAmount"
            name="principalAmount"
            type="number"
            step="0.01"
            min="1"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="1000.00"
          />
          {state?.errors?.principalAmount && (
            <p className="mt-1 text-sm text-red-600">
              {state.errors.principalAmount}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="currency"
            className="block text-sm font-medium text-gray-700"
          >
            Moneda
          </label>
          <select
            id="currency"
            name="currency"
            defaultValue="PEN"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="PEN">S/ (Soles)</option>
            <option value="USD">$ (Dolares)</option>
          </select>
        </div>
      </div>

      {/* Interest */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="interestRate"
            className="block text-sm font-medium text-gray-700"
          >
            Tasa de interes anual (%)
          </label>
          <input
            id="interestRate"
            name="interestRate"
            type="number"
            step="0.01"
            min="0"
            max="100"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="0 (sin intereses)"
          />
        </div>
        <div>
          <label
            htmlFor="interestType"
            className="block text-sm font-medium text-gray-700"
          >
            Tipo de interes
          </label>
          <select
            id="interestType"
            name="interestType"
            defaultValue="compensatorio"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="compensatorio">Compensatorio</option>
            <option value="moratorio">Moratorio</option>
          </select>
        </div>
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="disbursementDate"
            className="block text-sm font-medium text-gray-700"
          >
            Fecha de desembolso
          </label>
          <input
            id="disbursementDate"
            name="disbursementDate"
            type="date"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {state?.errors?.disbursementDate && (
            <p className="mt-1 text-sm text-red-600">
              {state.errors.disbursementDate}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="dueDate"
            className="block text-sm font-medium text-gray-700"
          >
            Fecha de vencimiento
          </label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {state?.errors?.dueDate && (
            <p className="mt-1 text-sm text-red-600">{state.errors.dueDate}</p>
          )}
        </div>
      </div>

      {/* Installments */}
      <div>
        <label
          htmlFor="installments"
          className="block text-sm font-medium text-gray-700"
        >
          Numero de cuotas
        </label>
        <input
          id="installments"
          name="installments"
          type="number"
          min="1"
          max="60"
          defaultValue="1"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Location */}
      <div>
        <label
          htmlFor="location"
          className="block text-sm font-medium text-gray-700"
        >
          Lugar de celebracion
        </label>
        <input
          id="location"
          name="location"
          type="text"
          defaultValue="Lima, Peru"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Additional clauses */}
      <div>
        <label
          htmlFor="additionalClauses"
          className="block text-sm font-medium text-gray-700"
        >
          Clausulas adicionales (opcional)
        </label>
        <textarea
          id="additionalClauses"
          name="additionalClauses"
          rows={3}
          maxLength={2000}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Clausulas o acuerdos adicionales entre las partes..."
        />
      </div>

      {state?.error && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
      >
        {isPending ? "Creando contrato..." : "Crear contrato"}
      </button>
    </form>
  );
}
