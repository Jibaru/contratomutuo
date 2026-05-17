import { UserButton } from "@clerk/nextjs";

export function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-4 md:px-6">
      <div className="flex-1">
        <h2 className="text-lg font-semibold text-gray-900 md:hidden">
          Contrato Mutuo
        </h2>
      </div>
      <UserButton afterSignOutUrl="/sign-in" />
    </header>
  );
}
