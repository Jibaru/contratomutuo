import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

interface ContractCardProps {
  contract: {
    id: string;
    principalAmount: string;
    currency: string;
    status: string;
    disbursementDate: Date;
    dueDate: Date;
    lenderId: string;
    borrowerId: string;
  };
}

export function ContractCard({ contract }: ContractCardProps) {
  return (
    <Link
      href={`/contracts/${contract.id}`}
      className="block rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <p className="text-lg font-semibold text-gray-900">
              {formatCurrency(contract.principalAmount, contract.currency)}
            </p>
            <StatusBadge status={contract.status} />
          </div>
          <p className="text-sm text-gray-500">
            Desembolso: {formatDate(contract.disbursementDate)} &middot;
            Vencimiento: {formatDate(contract.dueDate)}
          </p>
        </div>
      </div>
    </Link>
  );
}
