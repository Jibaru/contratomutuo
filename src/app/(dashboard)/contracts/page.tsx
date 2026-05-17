import Link from "next/link";
import { Plus } from "lucide-react";
import { getMyContracts } from "@/lib/actions/contracts";
import { ContractCard } from "@/components/contracts/contract-card";

export default async function ContractsPage() {
  const contracts = await getMyContracts();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis contratos</h1>
          <p className="mt-1 text-sm text-gray-500">
            Contratos donde participas como prestamista o prestatario.
          </p>
        </div>
        <Link
          href="/contracts/new"
          className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Nuevo contrato
        </Link>
      </div>

      {contracts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center">
          <p className="text-sm text-gray-500">
            No tienes contratos aun. Crea tu primer contrato de mutuo.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {contracts.map((contract) => (
            <ContractCard key={contract.id} contract={contract} />
          ))}
        </div>
      )}
    </div>
  );
}
