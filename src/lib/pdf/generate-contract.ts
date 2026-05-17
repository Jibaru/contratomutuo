import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 50,
    fontSize: 11,
    fontFamily: "Helvetica",
    lineHeight: 1.6,
  },
  title: {
    fontSize: 16,
    textAlign: "center",
    fontFamily: "Helvetica-Bold",
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 9,
    textAlign: "center",
    color: "#666",
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    marginTop: 20,
    marginBottom: 8,
  },
  paragraph: {
    marginBottom: 10,
    textAlign: "justify",
  },
  signatureBlock: {
    marginTop: 30,
    padding: 15,
    border: "1px solid #ccc",
    borderRadius: 4,
    marginBottom: 15,
  },
  signatureLabel: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    marginBottom: 5,
  },
  signatureDetail: {
    fontSize: 9,
    color: "#444",
    marginBottom: 2,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 50,
    right: 50,
    fontSize: 8,
    color: "#999",
    textAlign: "center",
  },
});

interface ContractPDFData {
  id: string;
  lender: { fullName: string; dni: string | null };
  borrower: { fullName: string; dni: string | null };
  principalAmount: string;
  currency: string;
  interestRate: string | null;
  interestType: string | null;
  disbursementDate: Date;
  dueDate: Date;
  installments: number | null;
  location: string | null;
  additionalClauses: string | null;
  signatures: {
    role: string;
    signedName: string;
    dniAtSigning: string;
    ipAddress: string;
    declarationOfIntent: string;
    signedAt: Date;
  }[];
}

function formatDatePDF(date: Date): string {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function formatCurrencyPDF(amount: string, currency: string): string {
  const num = parseFloat(amount);
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency,
  }).format(num);
}

function calcDays(from: Date, to: Date): number {
  const diff = new Date(to).getTime() - new Date(from).getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function generateContractPDF(data: ContractPDFData) {
  const days = calcDays(data.disbursementDate, data.dueDate);
  const lenderSig = data.signatures.find((s) => s.role === "lender");
  const borrowerSig = data.signatures.find((s) => s.role === "borrower");

  return React.createElement(
    Document,
    null,
    React.createElement(
      Page,
      { size: "A4", style: styles.page },
      React.createElement(Text, { style: styles.title }, "CONTRATO DE MUTUO DINERARIO"),
      React.createElement(
        Text,
        { style: styles.subtitle },
        `ID: ${data.id}`
      ),

      // PARTIES
      React.createElement(Text, { style: styles.sectionTitle }, "CLAUSULA PRIMERA - LAS PARTES"),
      React.createElement(
        Text,
        { style: styles.paragraph },
        `Conste por el presente documento el contrato de mutuo dinerario que celebran:\n\n` +
          `EL MUTUANTE: ${data.lender.fullName}, identificado con DNI N° ${data.lender.dni ?? "---"}, en adelante EL MUTUANTE.\n\n` +
          `EL MUTUATARIO: ${data.borrower.fullName}, identificado con DNI N° ${data.borrower.dni ?? "---"}, en adelante EL MUTUATARIO.`
      ),

      // OBJECT
      React.createElement(Text, { style: styles.sectionTitle }, "CLAUSULA SEGUNDA - OBJETO"),
      React.createElement(
        Text,
        { style: styles.paragraph },
        `Por el presente contrato, EL MUTUANTE entrega en calidad de prestamo a EL MUTUATARIO la suma de ${formatCurrencyPDF(data.principalAmount, data.currency)} (${data.currency}), quien declara recibirlo a su entera satisfaccion.`
      ),

      // TERM
      React.createElement(Text, { style: styles.sectionTitle }, "CLAUSULA TERCERA - PLAZO"),
      React.createElement(
        Text,
        { style: styles.paragraph },
        `El presente mutuo tiene un plazo de ${days} dias calendario, contados a partir del ${formatDatePDF(data.disbursementDate)}, venciendo el ${formatDatePDF(data.dueDate)}.`
      ),

      // INTEREST
      React.createElement(Text, { style: styles.sectionTitle }, "CLAUSULA CUARTA - INTERESES"),
      React.createElement(
        Text,
        { style: styles.paragraph },
        data.interestRate
          ? `Las partes acuerdan una tasa de interes ${data.interestType ?? "compensatorio"} de ${data.interestRate}% anual sobre el monto del capital prestado.`
          : `Las partes acuerdan que el presente mutuo no genera intereses.`
      ),

      // PAYMENT
      React.createElement(Text, { style: styles.sectionTitle }, "CLAUSULA QUINTA - FORMA DE PAGO"),
      React.createElement(
        Text,
        { style: styles.paragraph },
        `EL MUTUATARIO se obliga a devolver el monto prestado en ${data.installments ?? 1} cuota(s), mediante transferencia bancaria, billetera digital u otro medio electronico verificable.`
      ),

      // ADDITIONAL
      ...(data.additionalClauses
        ? [
            React.createElement(
              Text,
              { style: styles.sectionTitle, key: "additional-title" },
              "CLAUSULA SEXTA - ACUERDOS ADICIONALES"
            ),
            React.createElement(
              Text,
              { style: styles.paragraph, key: "additional-text" },
              data.additionalClauses
            ),
          ]
        : []),

      // E-SIGNATURE CLAUSE
      React.createElement(
        Text,
        { style: styles.sectionTitle },
        `CLAUSULA ${data.additionalClauses ? "SEPTIMA" : "SEXTA"} - FIRMA ELECTRONICA`
      ),
      React.createElement(
        Text,
        { style: styles.paragraph },
        `Las partes declaran que la firma electronica utilizada en el presente contrato tiene validez legal conforme a la Ley N° 27269, Ley de Firmas y Certificados Digitales del Peru, y su Reglamento. Ambas partes reconocen que la firma electronica simple constituye manifestacion de voluntad suficiente para los efectos del presente contrato, celebrado en ${data.location ?? "Lima, Peru"}.`
      ),

      // SIGNATURES
      React.createElement(Text, { style: styles.sectionTitle }, "FIRMAS"),
      ...(lenderSig
        ? [
            React.createElement(
              View,
              { style: styles.signatureBlock, key: "lender-sig" },
              React.createElement(Text, { style: styles.signatureLabel }, "EL MUTUANTE"),
              React.createElement(Text, { style: styles.signatureDetail }, `Nombre: ${lenderSig.signedName}`),
              React.createElement(Text, { style: styles.signatureDetail }, `DNI: ${lenderSig.dniAtSigning}`),
              React.createElement(Text, { style: styles.signatureDetail }, `Fecha/Hora: ${new Date(lenderSig.signedAt).toLocaleString("es-PE")}`),
              React.createElement(Text, { style: styles.signatureDetail }, `IP: ${lenderSig.ipAddress}`),
              React.createElement(Text, { style: styles.signatureDetail }, `Declaracion: ${lenderSig.declarationOfIntent}`)
            ),
          ]
        : []),
      ...(borrowerSig
        ? [
            React.createElement(
              View,
              { style: styles.signatureBlock, key: "borrower-sig" },
              React.createElement(Text, { style: styles.signatureLabel }, "EL MUTUATARIO"),
              React.createElement(Text, { style: styles.signatureDetail }, `Nombre: ${borrowerSig.signedName}`),
              React.createElement(Text, { style: styles.signatureDetail }, `DNI: ${borrowerSig.dniAtSigning}`),
              React.createElement(Text, { style: styles.signatureDetail }, `Fecha/Hora: ${new Date(borrowerSig.signedAt).toLocaleString("es-PE")}`),
              React.createElement(Text, { style: styles.signatureDetail }, `IP: ${borrowerSig.ipAddress}`),
              React.createElement(Text, { style: styles.signatureDetail }, `Declaracion: ${borrowerSig.declarationOfIntent}`)
            ),
          ]
        : []),

      // Footer
      React.createElement(
        Text,
        { style: styles.footer },
        `Documento generado electronicamente. ID: ${data.id}`
      )
    )
  );
}
