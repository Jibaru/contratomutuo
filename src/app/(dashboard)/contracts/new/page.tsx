import { getAvailableUsers } from "@/lib/actions/contracts";
import { ContractForm } from "@/components/contracts/contract-form";

export default async function NewContractPage() {
  const availableUsers = await getAvailableUsers();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Nuevo contrato</h1>
        <p className="mt-1 text-sm text-gray-500">
          Crea un nuevo contrato de mutuo. Tu seras el prestamista (mutuante).
        </p>
      </div>

      <ContractForm availableUsers={availableUsers} />
    </div>
  );
}
