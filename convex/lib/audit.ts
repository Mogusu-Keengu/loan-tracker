import { Doc } from "../_generated/dataModel";
import { MutationCtx } from "../_generated/server";

type AuditEntry = Omit<Doc<"auditLogs">, "_id" | "_creationTime" | "at" | "actor">;

export async function writeAudit(ctx: MutationCtx, actor: string, entry: AuditEntry) {
  await ctx.db.insert("auditLogs", { at: new Date().toISOString(), actor, ...entry });
}

// Records an admin or sign-in change about a person
export async function logUserEvent(ctx: MutationCtx, actor: string, person: string, note: string) {
  await writeAudit(ctx, actor, {
    action: "USER_EVENT",
    loanId: "-",
    borrower: person,
    amount: 0,
    method: "-",
    reference: "-",
    note,
  });
}