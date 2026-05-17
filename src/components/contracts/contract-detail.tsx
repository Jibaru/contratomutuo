"use client";

import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "./status-badge";
import { SubmitForSignaturesButton } from "./submit-for-signatures-button";
import Link from "next/link";

interface ContractDetailProps {
  contract: {
    id: string;
    principalAmount: string;
    currency: string;
    interestRate: string | null;
    interestType: string | null;
    disbursementDate: Date;
    dueDate: Date;
    installments: number | null;
    location: string | null;
    additionalClauses: string | null;
    status: string;
    createdBy: string;
    lender: { id: string; fullName: string; email: string; dni: string | null };
    borrower: { id: string; fullName: string; email: string; dni: string | null };
    signatures: { id: string; userId: string; role: string; signedAt: Date }[];
    payments: { id: string; amount: string; status: string }[];
  };
  currentUserId: string;
}

export function ContractDetail({ contract, currentUserId }: ContractDetailProps) {
  const isCreator = contract.createdBy === currentUserId;
  const hasSigned = contract.signatures.some(
    (s) => s.userId === currentUserId
  );
  const canSign =
    contract.status === "pending_signatures" && !hasSigned;
  const canSubmitForSignatures =
    contract.status === "draft" && isCreator;

  const totalPaid = contract.payments
    .filter((p) => p.status === "confirmed")
    .reduce((sum, p) => sum + parseFloat(p.amount), 0);

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Contrato de Mutuo
          </h1>
          <p className="mt-1 text-xs text-gray-400 font-mono">{contract.id}</p>
        </div>
        <StatusBadge status={contract.status} />
      </div>

      {/* Parties */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Partes</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase">
              Mutuante (Prestamista)
            </p>
            <p className="text-sm font-medium text-gray-900">
              {contract.lender.fullName}
            </p>
            <p className="text-xs text-gray-500">{contract.lender.email}</p>
            {contract.lender.dni && (
              <p className="text-xs text-gray-500">DNI: {contract.lender.dni}</p>
            )}
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase">
              Mutuatario (Prestatario)
            </p>
            <p className="text-sm font-medium text-gray-900">
              {contract.borrower.fullName}
            </p>
            <p className="text-xs text-gray-500">{contract.borrower.email}</p>
            {contract.borrower.dni && (
              <p className="text-xs text-gray-500">
                DNI: {contract.borrower.dni}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Terms */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Condiciones del prestamo
        </h2>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-500">Monto</dt>
            <dd className="font-medium text-gray-900">
              {formatCurrency(contract.principalAmount, contract.currency)}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Interes anual</dt>
            <dd className="font-medium text-gray-900">
              {contract.interestRate
                ? `${contract.interestRate}% (${contract.interestType})`
                : "Sin intereses"}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Fecha de desembolso</dt>
            <dd className="font-medium text-gray-900">
              {formatDate(contract.disbursementDate)}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Fecha de vencimiento</dt>
            <dd className="font-medium text-gray-900">
              {formatDate(contract.dueDate)}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Cuotas</dt>
            <dd className="font-medium text-gray-900">
              {contract.installments ?? 1}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Lugar</dt>
            <dd className="font-medium text-gray-900">
              {contract.location ?? "Lima, Peru"}
            </dd>
          </div>
        </dl>
        {contract.additionalClauses && (
          <div>
            <p className="text-sm text-gray-500">Clausulas adicionales:</p>
            <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
              {contract.additionalClauses}
            </p>
          </div>
        )}
      </div>

      {/* Signatures */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Firmas</h2>
        <div className="space-y-2">
          {["lender", "borrower"].map((role) => {
            const sig = contract.signatures.find((s) => s.role === role);
            const person =
              role === "lender" ? contract.lender : contract.borrower;
            return (
              <div
                key={role}
                className="flex items-center justify-between rounded-md border border-gray-100 p-3"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {person.fullName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {role === "lender" ? "Mutuante" : "Mutuatario"}
                  </p>
                </div>
                {sig ? (
                  <span className="text-xs text-green-600 font-medium">
                    Firmado el {formatDate(sig.signedAt)}
                  </span>
                ) : (
                  <span className="text-xs text-gray-400">Pendiente</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Progress (only for active/completed contracts) */}
      {(contract.status === "active" || contract.status === "completed") && (
        <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Pagos</h2>
            <Link
              href={`/contracts/${contract.id}/payments`}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Ver pagos &rarr;
            </Link>
          </div>
          <div>
            <p className="text-sm text-gray-500">
              Pagado:{" "}
              <span className="font-medium text-gray-900">
                {formatCurrency(totalPaid, contract.currency)}
              </span>{" "}
              de{" "}
              <span className="font-medium">
                {formatCurrency(contract.principalAmount, contract.currency)}
              </span>
            </p>
            <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
              <div
                className="h-2 rounded-full bg-green-500"
                style={{
                  width: `${Math.min(
                    (totalPaid / parseFloat(contract.principalAmount)) * 100,
                    100
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        {canSubmitForSignatures && (
          <SubmitForSignaturesButton contractId={contract.id} />
        )}
        {canSign && (
          <Link
            href={`/contracts/${contract.id}/sign`}
            className="inline-flex items-center rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700"
          >
            Firmar contrato
          </Link>
        )}
        {contract.status === "active" && (
          <Link
            href={`/contracts/${contract.id}/payments`}
            className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
          >
            Registrar pago
          </Link>
        )}
        {(contract.status === "active" ||
          contract.status === "completed") && (
          <Link
            href={`/api/contracts/${contract.id}/pdf`}
            target="_blank"
            className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
          >
            Descargar PDF
          </Link>
        )}
      </div>
    </div>
  );
}
