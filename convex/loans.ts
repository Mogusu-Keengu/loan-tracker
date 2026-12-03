import { ConvexError, v } from "convex/values";
import { mutation, query, MutationCtx } from "./_generated/server";
import { Doc } from "./_generated/dataModel";
import { interestType, paymentMethod } from "./schema";
import { totalToRepay } from "./lib/loanMath";

// Until login is added, every action is recorded under this name.
// Later, replace it with the signed-in user's name.
const ACTOR = "Admin";

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

async function writeAudit(
  ctx: MutationCtx,
  entry: Omit<Doc<"auditLogs">, "_id" | "_creationTime" | "at" | "actor">
) {
  await ctx.db.insert("auditLogs", { at: new Date().toISOString(), actor: ACTOR, ...entry });
}

// All loans with their payments, in the shape the React app already uses
export const list = query({
  args: {},
  handler: async (ctx) => {
    const loans = await ctx.db.query("loans").collect();
    const payments = await ctx.db.query("payments").collect();

    const byLoan = new Map<string, Doc<"payments">[]>();
    for (const p of payments) {
      const group = byLoan.get(p.loanId) ?? [];
      group.push(p);
      byLoan.set(p.loanId, group);
    }

    return loans.map((l) => ({
      id: l.code,
      borrower: l.borrower,
      idNumber: l.idNumber,
      phone: l.phone,
      principal: l.principal,
      startDate: l.startDate,
      firstDueDate: l.firstDueDate,
      interestType: l.interestType,
      rate: l.rate,
      legalFeePct: l.legalFeePct,
      termMonths: l.termMonths,
      createdAt: l.createdAt,
      payments: (byLoan.get(l._id) ?? [])
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((p) => ({
          id: p._id,
          date: p.date,
          amount: p.amount,
          method: p.method,
          reference: p.reference,
          recordedBy: p.recordedBy,
        })),
    }));
  },
});

export const create = mutation({
  args: {
    borrower: v.string(),
    idNumber: v.string(),
    phone: v.string(),
    principal: v.number(),
    startDate: v.string(),
    firstDueDate: v.string(),
    interestType,
    rate: v.number(),
    legalFeePct: v.number(),
    termMonths: v.number(),
  },
  handler: async (ctx, args) => {
    // The browser checks these too, but the server never trusts the browser
    const borrower = args.borrower.trim();
    const idNumber = args.idNumber.trim();
    const phone = args.phone.trim();

    if (borrower.length < 2) throw new ConvexError("Enter the borrower's full name.");
    if (!/^\d{6,10}$/.test(idNumber)) throw new ConvexError("Enter a valid ID number (6 to 10 digits).");
    if (!/^[0-9 +]{9,15}$/.test(phone)) throw new ConvexError("Enter a valid phone number.");
    if (!(args.principal > 0)) throw new ConvexError("Amount must be greater than zero.");
    if (!(args.rate > 0 && args.rate <= 100)) throw new ConvexError("Rate must be between 0 and 100.");
    if (!(args.legalFeePct >= 0 && args.legalFeePct <= 100)) throw new ConvexError("Legal fee must be between 0 and 100.");
    if (!Number.isInteger(args.termMonths) || args.termMonths < 1 || args.termMonths > 60) {
      throw new ConvexError("Term must be 1 to 60 months.");
    }
    if (!DATE_FORMAT.test(args.startDate) || !DATE_FORMAT.test(args.firstDueDate)) {
      throw new ConvexError("Enter valid dates.");
    }
    if (args.firstDueDate < args.startDate) {
      throw new ConvexError("First instalment cannot be before the start date.");
    }

    // Next loan number (L-1001, L-1002, ...)
    const counter = await ctx.db
      .query("counters")
      .withIndex("by_name", (q) => q.eq("name", "loan"))
      .unique();
    let next = 1001;
    if (counter) {
      next = counter.value + 1;
      await ctx.db.patch(counter._id, { value: next });
    } else {
      await ctx.db.insert("counters", { name: "loan", value: next });
    }
    const code = `L-${next}`;

    await ctx.db.insert("loans", {
      ...args,
      borrower,
      idNumber,
      phone,
      code,
      createdAt: new Date().toISOString().slice(0, 10),
    });

    await writeAudit(ctx, {
      action: "LOAN_CREATED",
      loanId: code,
      borrower,
      amount: args.principal,
      method: "-",
      reference: "-",
      note: `ID ${idNumber} · ${args.interestType === "monthly" ? "Monthly" : "One-time"} interest ${args.rate}%, legal fee ${args.legalFeePct}%, ${args.termMonths} months`,
    });

    return code;
  },
});

export const addPayment = mutation({
  args: {
    loanId: v.string(), // the readable code, e.g. "L-1001"
    amount: v.number(),
    method: paymentMethod,
    reference: v.string(),
  },
  handler: async (ctx, args) => {
    const loan = await ctx.db
      .query("loans")
      .withIndex("by_code", (q) => q.eq("code", args.loanId))
      .unique();
    if (!loan) throw new ConvexError("Loan not found.");

    if (!(args.amount > 0)) throw new ConvexError("Enter an amount greater than zero.");

    const existing = await ctx.db
      .query("payments")
      .withIndex("by_loan", (q) => q.eq("loanId", loan._id))
      .collect();
    const paid = existing.reduce((sum, p) => sum + p.amount, 0);
    const balance = Math.max(0, totalToRepay(loan) - paid);

    if (balance <= 0.5) throw new ConvexError("This loan is already fully paid.");
    if (args.amount > balance + 0.5) throw new ConvexError("Amount is more than the remaining balance.");

    const reference = args.reference.trim();
    if (args.method !== "Cash" && !reference) throw new ConvexError("Add the transaction reference.");

    // The same M-Pesa or bank reference cannot be recorded twice
    if (reference) {
      const duplicate = await ctx.db
        .query("payments")
        .withIndex("by_reference", (q) => q.eq("reference", reference))
        .first();
      if (duplicate) throw new ConvexError("This reference has already been recorded.");
    }

    const storedReference = reference || "-";
    await ctx.db.insert("payments", {
      loanId: loan._id,
      amount: args.amount,
      method: args.method,
      reference: storedReference,
      recordedBy: ACTOR,
      date: new Date().toISOString(),
    });

    const balanceAfter = Math.max(0, balance - args.amount);
    await writeAudit(ctx, {
      action: "PAYMENT_RECORDED",
      loanId: loan.code,
      borrower: loan.borrower,
      amount: args.amount,
      method: args.method,
      reference: storedReference,
      note: `Balance after: ${Math.round(balanceAfter)}`,
    });

    return { balanceAfter };
  },
});