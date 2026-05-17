import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Contrato Mutuo",
  description: "Gestión de contratos de préstamo entre amigos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="es" className={`${geist.variable} h-full antialiased`}>
        <body className="min-h-full flex flex-col font-[family-name:var(--font-geist)]">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
