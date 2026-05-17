import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { FileText, Plus } from "lucide-react";

export default async function DashboardPage() {
  const user = await currentUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Hola, {user?.firstName ?? "Usuario"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Gestiona tus contratos de mutuo de forma simple y segura.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/contracts/new"
          className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
            <Plus className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Nuevo contrato</h3>
            <p className="text-sm text-gray-500">
              Crea un nuevo contrato de mutuo
            </p>
          </div>
        </Link>

        <Link
          href="/contracts"
          className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50">
            <FileText className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Mis contratos</h3>
            <p className="text-sm text-gray-500">
              Ver todos tus contratos activos
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
