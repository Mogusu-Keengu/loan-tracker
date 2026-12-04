

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const interestType = v.union(v.literal("monthly"), v.literal("flat"));

export const paymentMethod = v.union(
  v.literal("M-Pesa"),
  v.literal("Cash"),
  v.literal("Bank transfer")
);

export const roleValidator = v.union(v.literal("superadmin"), v.literal("manager"));
// TEMPORARY: lets your existing admin/staff rows pass validation until you migrate them
const storedRole = v.union(v.literal("superadmin"), v.literal("manager"), v.literal("admin"), v.literal("staff"));
export default defineSchema({
  // People who can sign in. New accounts start as "pending" with no role and no access.
  users: defineTable({
    name: v.optional(v.string()),
    role: v.optional(storedRole),
    status: v.union(v.literal("pending"), v.literal("active"), v.literal("disabled")),
    failedClaims: v.number(), // wrong invite codes entered so far
  }).index("by_role", ["role"]),

  // One-time codes the admin gives to people they invite
  invites: defineTable({
    code: v.string(),
    label: v.string(), // who the invite is for
    role: storedRole,
    expiresAt: v.number(), // milliseconds
    usedBy: v.optional(v.id("users")),
    createdAt: v.string(),
    createdBy: v.string(),
  }).index("by_code", ["code"]),

  // One row per loan. `code` is the readable ID shown in the app (L-1001, L-1002...)
  loans: defineTable({
    code: v.string(),
    borrower: v.string(),
    idNumber: v.string(),
    phone: v.string(),
    principal: v.number(),
    startDate: v.string(), // YYYY-MM-DD
    firstDueDate: v.string(), // YYYY-MM-DD
    interestType,
    rate: v.number(),
    legalFeePct: v.number(),
    termMonths: v.number(),
    createdAt: v.string(), // YYYY-MM-DD
  }).index("by_code", ["code"]),

  // Repayments. Rows are only ever added, never edited or deleted.
  payments: defineTable({
    loanId: v.id("loans"),
    amount: v.number(),
    method: paymentMethod,
    reference: v.string(), // "-" when a cash payment has no receipt number
    recordedBy: v.string(),
    date: v.string(), // ISO date and time
  })
    .index("by_loan", ["loanId"])
    .index("by_reference", ["reference"]),

  // Every loan, payment and user change. Rows are only ever added.
  auditLogs: defineTable({
    at: v.string(), // ISO date and time
    action: v.union(
      v.literal("LOAN_CREATED"),
      v.literal("PAYMENT_RECORDED"),
      v.literal("USER_EVENT")
    ),
    actor: v.string(),
    loanId: v.string(), // the readable loan code, or "-"
    borrower: v.string(), // for user events, the person affected
    amount: v.number(),
    method: v.string(),
    reference: v.string(),
    note: v.string(),
  }),

  // One saved Excel report per week. Rows are only ever added.
  reports: defineTable({
    weekStart: v.string(), // the Monday of the week, YYYY-MM-DD
    weekNumber: v.number(),
    year: v.number(),
    fileName: v.string(),
    storageId: v.id("_storage"),
    generatedAt: v.string(), // ISO date and time
    generatedBy: v.string(),
    activeLoans: v.number(),
    totalOwed: v.number(),
    overdueAmount: v.number(),
  }).index("by_weekStart", ["weekStart"]),

  // Hands out loan numbers one at a time without duplicates
  counters: defineTable({
    name: v.string(),
    value: v.number(),
  }).index("by_name", ["name"]),
});