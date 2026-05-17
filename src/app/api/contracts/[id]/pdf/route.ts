import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { contracts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { renderToBuffer } from "@react-pdf/renderer";
import { generateContractPDF } from "@/lib/pdf/generate-contract";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;

  const contract = await db.query.contracts.findFirst({
    where: eq(contracts.id, id),
    with: {
      lender: true,
      borrower: true,
      signatures: true,
    },
  });

  if (!contract) {
    return new Response("Not found", { status: 404 });
  }

  // Only parties can download
  if (contract.lenderId !== userId && contract.borrowerId !== userId) {
    return new Response("Forbidden", { status: 403 });
  }

  const pdfDocument = generateContractPDF(contract);
  const buffer = await renderToBuffer(pdfDocument);
  const uint8 = new Uint8Array(buffer);

  return new Response(uint8, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="contrato-mutuo-${id}.pdf"`,
    },
  });
}
