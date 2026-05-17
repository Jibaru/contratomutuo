import { notFound, redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import { getContract } from "@/lib/actions/contracts";
import { SignatureForm } from "@/components/contracts/signature-form";

export default async function SignContractPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const contract = await getContract(id);
  const user = await currentUser();

  if (!contract || !user) notFound();

  if (contract.status !== "pending_signatures") {
    redirect(`/contracts/${id}`);
  }

  // Check if user already signed
  const alreadySigned = contract.signatures.some(
    (s) => s.userId === user.id
  );
  if (alreadySigned) {
    redirect(`/contracts/${id}`);
  }

  const role =
    contract.lenderId === user.id ? "lender" : "borrower";

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Firmar contrato</h1>
        <p className="mt-1 text-sm text-gray-500">
          Firma electronica con validez legal (Ley 27269).
        </p>
      </div>

      <SignatureForm contractId={id} role={role} />
    </div>
  );
}
