import { query } from "./_generated/server";

// Newest first. There is deliberately no function to edit or delete entries.
export const list = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("auditLogs").order("desc").take(500);
    return rows.map((r) => ({
      id: r._id,
      at: r.at,
      action: r.action,
      actor: r.actor,
      loanId: r.loanId,
      borrower: r.borrower,
      amount: r.amount,
      method: r.method,
      reference: r.reference,
      note: r.note,
    }));
  },
});