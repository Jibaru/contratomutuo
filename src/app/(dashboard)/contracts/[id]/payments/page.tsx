import { notFound } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import { getContract } from "@/lib/actions/contracts";
import { PaymentForm } from "@/components/payments/payment-form";
import { PaymentList } from "@/components/payments/payment-list";

export default async function PaymentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const contract = await getContract(id);
  const user = await currentUser();

  if (!contract || !user) notFound();

  const isLender = contract.lenderId === user.id;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pagos</h1>
        <p className="mt-1 text-sm text-gray-500">
          Registra y confirma los pagos de este contrato.
        </p>
      </div>

      {/* Payment form (only for active contracts) */}
      {contract.status === "active" && (
        <PaymentForm contractId={id} />
      )}

      {/* Payment list */}
      <PaymentList
        payments={contract.payments}
        isLender={isLender}
        currency={contract.currency}
      />
    </div>
  );
}
