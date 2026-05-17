import {
  pgTable,
  text,
  timestamp,
  integer,
  numeric,
  pgEnum,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// === ENUMS ===

export const contractStatusEnum = pgEnum("contract_status", [
  "draft",
  "pending_signatures",
  "active",
  "completed",
  "overdue",
  "cancelled",
]);

export const contractRoleEnum = pgEnum("contract_role", [
  "lender",
  "borrower",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "confirmed",
  "rejected",
]);

// === TABLES ===

export const users = pgTable("users", {
  id: text("id").primaryKey(), // Clerk user ID
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  dni: text("dni"), // 8-digit DNI peruano
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const contracts = pgTable("contracts", {
  id: uuid("id").defaultRandom().primaryKey(),

  // Parties
  lenderId: text("lender_id")
    .notNull()
    .references(() => users.id),
  borrowerId: text("borrower_id")
    .notNull()
    .references(() => users.id),

  // Contract terms
  principalAmount: numeric("principal_amount", {
    precision: 12,
    scale: 2,
  }).notNull(),
  currency: text("currency").notNull().default("PEN"),
  interestRate: numeric("interest_rate", { precision: 5, scale: 2 }),
  interestType: text("interest_type").default("compensatorio"),
  disbursementDate: timestamp("disbursement_date").notNull(),
  dueDate: timestamp("due_date").notNull(),

  // Payment structure
  installments: integer("installments").default(1),

  // Additional terms
  location: text("location").default("Lima, Peru"),
  additionalClauses: text("additional_clauses"),

  // State
  status: contractStatusEnum("status").notNull().default("draft"),

  // Metadata
  createdBy: text("created_by")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const signatures = pgTable("signatures", {
  id: uuid("id").defaultRandom().primaryKey(),
  contractId: uuid("contract_id")
    .notNull()
    .references(() => contracts.id),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  role: contractRoleEnum("role").notNull(),

  // Legal signature data (Peru Ley 27269 compliance)
  signedName: text("signed_name").notNull(),
  dniAtSigning: text("dni_at_signing").notNull(),
  ipAddress: text("ip_address").notNull(),
  userAgent: text("user_agent").notNull(),
  declarationOfIntent: text("declaration_of_intent").notNull(),

  // Timestamp
  signedAt: timestamp("signed_at").defaultNow().notNull(),
});

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  contractId: uuid("contract_id")
    .notNull()
    .references(() => contracts.id),

  // Payment details
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  installmentNumber: integer("installment_number"),
  paymentDate: timestamp("payment_date").notNull(),
  paymentMethod: text("payment_method"),
  note: text("note"),

  // Evidence file (UploadX)
  fileKey: text("file_key").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),

  // State
  status: paymentStatusEnum("status").notNull().default("pending"),

  // Who uploaded / confirmed
  uploadedBy: text("uploaded_by")
    .notNull()
    .references(() => users.id),
  confirmedBy: text("confirmed_by").references(() => users.id),
  confirmedAt: timestamp("confirmed_at"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// === RELATIONS ===

export const usersRelations = relations(users, ({ many }) => ({
  contractsAsLender: many(contracts, { relationName: "lender" }),
  contractsAsBorrower: many(contracts, { relationName: "borrower" }),
  signatures: many(signatures),
  paymentsUploaded: many(payments),
}));

export const contractsRelations = relations(contracts, ({ one, many }) => ({
  lender: one(users, {
    fields: [contracts.lenderId],
    references: [users.id],
    relationName: "lender",
  }),
  borrower: one(users, {
    fields: [contracts.borrowerId],
    references: [users.id],
    relationName: "borrower",
  }),
  createdByUser: one(users, {
    fields: [contracts.createdBy],
    references: [users.id],
  }),
  signatures: many(signatures),
  payments: many(payments),
}));

export const signaturesRelations = relations(signatures, ({ one }) => ({
  contract: one(contracts, {
    fields: [signatures.contractId],
    references: [contracts.id],
  }),
  user: one(users, {
    fields: [signatures.userId],
    references: [users.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  contract: one(contracts, {
    fields: [payments.contractId],
    references: [contracts.id],
  }),
  uploadedByUser: one(users, {
    fields: [payments.uploadedBy],
    references: [users.id],
  }),
  confirmedByUser: one(users, {
    fields: [payments.confirmedBy],
    references: [users.id],
  }),
}));
