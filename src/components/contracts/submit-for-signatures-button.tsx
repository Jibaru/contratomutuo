"use client";

import { useState, useTransition } from "react";
import { submitForSignatures } from "@/lib/actions/contracts";

export function SubmitForSignaturesButton({
  contractId,
}: {
  contractId: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleClick = () => {
    startTransition(async () => {
      const result = await submitForSignatures(contractId);
      if (result?.error) {
        setError(result.error);
      }
    });
  };

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={isPending}
        className="inline-flex items-center rounded-md bg-yellow-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-yellow-700 disabled:opacity-50"
      >
        {isPending ? "Enviando..." : "Enviar para firma"}
      </button>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
