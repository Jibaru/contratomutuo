"use client";

import { useActionState, useState } from "react";
import { createPayment } from "@/lib/actions/payments";
import { UploadDropzone } from "@/lib/uploadx-components";

interface PaymentFormProps {
  contractId: string;
}

export function PaymentForm({ contractId }: PaymentFormProps) {
  const [state, formAction, isPending] = useActionState(createPayment, null);
  const [uploadedFile, setUploadedFile] = useState<{
    key: string;
    name: string;
    type: string;
  } | null>(null);

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">Registrar pago</h2>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="contractId" value={contractId} />
        <input type="hidden" name="fileKey" value={uploadedFile?.key ?? ""} />
        <input type="hidden" name="fileName" value={uploadedFile?.name ?? ""} />
        <input type="hidden" name="fileType" value={uploadedFile?.type ?? ""} />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="amount"
              className="block text-sm font-medium text-gray-700"
            >
              Monto pagado
            </label>
            <input
              id="amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {state?.errors?.amount && (
              <p className="mt-1 text-sm text-red-600">{state.errors.amount}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="paymentDate"
              className="block text-sm font-medium text-gray-700"
            >
              Fecha de pago
            </label>
            <input
              id="paymentDate"
              name="paymentDate"
              type="date"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="paymentMethod"
              className="block text-sm font-medium text-gray-700"
            >
              Metodo de pago
            </label>
            <select
              id="paymentMethod"
              name="paymentMethod"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Seleccionar...</option>
              <option value="yape">Yape</option>
              <option value="plin">Plin</option>
              <option value="transferencia">Transferencia bancaria</option>
              <option value="efectivo">Efectivo</option>
              <option value="otro">Otro</option>
            </select>
            {state?.errors?.paymentMethod && (
              <p className="mt-1 text-sm text-red-600">
                {state.errors.paymentMethod}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="installmentNumber"
              className="block text-sm font-medium text-gray-700"
            >
              N° de cuota (opcional)
            </label>
            <input
              id="installmentNumber"
              name="installmentNumber"
              type="number"
              min="1"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="note"
            className="block text-sm font-medium text-gray-700"
          >
            Nota (opcional)
          </label>
          <input
            id="note"
            name="note"
            type="text"
            maxLength={500}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Ej: Pago parcial de cuota 2"
          />
        </div>

        {/* File upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Comprobante de pago
          </label>
          {uploadedFile ? (
            <div className="flex items-center justify-between rounded-md border border-green-200 bg-green-50 p-3">
              <p className="text-sm text-green-800">{uploadedFile.name}</p>
              <button
                type="button"
                onClick={() => setUploadedFile(null)}
                className="text-sm text-red-600 hover:text-red-700"
              >
                Eliminar
              </button>
            </div>
          ) : (
            <UploadDropzone
              endpoint="paymentEvidence"
              onClientUploadComplete={(files) => {
                if (files?.[0]) {
                  setUploadedFile({
                    key: files[0].key,
                    name: files[0].name,
                    type: files[0].type,
                  });
                }
              }}
              onUploadError={(error) => {
                console.error("Upload error:", error);
              }}
            />
          )}
          {state?.errors?.fileKey && (
            <p className="mt-1 text-sm text-red-600">{state.errors.fileKey}</p>
          )}
        </div>

        {state?.error && (
          <p className="text-sm text-red-600">{state.error}</p>
        )}
        {state?.success && (
          <p className="text-sm text-green-600">Pago registrado correctamente.</p>
        )}

        <button
          type="submit"
          disabled={isPending || !uploadedFile}
          className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {isPending ? "Registrando..." : "Registrar pago"}
        </button>
      </form>
    </div>
  );
}
