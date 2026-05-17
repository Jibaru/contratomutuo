"use client";

import { useTransition } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/contracts/status-badge";
import { confirmPayment, rejectPayment } from "@/lib/actions/payments";

interface PaymentListProps {
  payments: {
    id: string;
    amount: string;
    paymentDate: Date;
    paymentMethod: string | null;
    note: string | null;
    fileKey: string;
    fileName: string;
    status: string;
    installmentNumber: number | null;
  }[];
  isLender: boolean;
  currency: string;
}

export function PaymentList({ payments, isLender, currency }: PaymentListProps) {
  const [isPending, startTransition] = useTransition();

  if (payments.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
        <p className="text-sm text-gray-500">No hay pagos registrados aun.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-900">
        Historial de pagos
      </h2>
      {payments.map((payment) => (
        <div
          key={payment.id}
          className="rounded-lg border border-gray-200 bg-white p-4 space-y-2"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <p className="text-sm font-semibold text-gray-900">
                {formatCurrency(payment.amount, currency)}
              </p>
              <StatusBadge status={payment.status} />
            </div>
            <p className="text-xs text-gray-500">
              {formatDate(payment.paymentDate)}
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-500">
            {payment.paymentMethod && (
              <span className="capitalize">{payment.paymentMethod}</span>
            )}
            {payment.installmentNumber && (
              <span>Cuota #{payment.installmentNumber}</span>
            )}
            <a
              href={`/api/uploadx/f/${payment.fileKey}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-700"
            >
              Ver comprobante
            </a>
          </div>

          {payment.note && (
            <p className="text-xs text-gray-500 italic">{payment.note}</p>
          )}

          {/* Lender actions for pending payments */}
          {isLender && payment.status === "pending" && (
            <div className="flex gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() =>
                  startTransition(async () => { await confirmPayment(payment.id); })
                }
                disabled={isPending}
                className="rounded-md bg-green-600 px-3 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
              >
                Confirmar
              </button>
              <button
                onClick={() =>
                  startTransition(async () => { await rejectPayment(payment.id); })
                }
                disabled={isPending}
                className="rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                Rechazar
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
