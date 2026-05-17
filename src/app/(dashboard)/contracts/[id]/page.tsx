import { notFound } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import { getContract } from "@/lib/actions/contracts";
import { ContractDetail } from "@/components/contracts/contract-detail";

export default async function ContractDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const contract = await getContract(id);
  const user = await currentUser();

  if (!contract || !user) notFound();

  return <ContractDetail contract={contract} currentUserId={user.id} />;
}
