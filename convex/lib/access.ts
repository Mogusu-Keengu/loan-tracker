// import { getAuthUserId } from "@convex-dev/auth/server";
// import { ConvexError } from "convex/values";
// import { Doc } from "../_generated/dataModel";
// import { MutationCtx, QueryCtx } from "../_generated/server";

// type Ctx = QueryCtx | MutationCtx;

// // Must be signed in AND activated AND not disabled
// export async function requireUser(ctx: Ctx) {
//   const userId = await getAuthUserId(ctx);
//   if (!userId) throw new ConvexError("Please sign in.");

//   const user = await ctx.db.get(userId);
//   if (!user) throw new ConvexError("Account not found.");
//   if (user.status !== "active" || !user.role) throw new ConvexError("Your account is not active.");

//   return { userId, user };
// }

// // Same, and must also be an admin
// export async function requireAdmin(ctx: Ctx) {
//   const result = await requireUser(ctx);
//   if (result.user.role !== "admin") throw new ConvexError("Only admins can do this.");
//   return result;
// }

// // The name recorded in audit logs and payments
// export const actorName = (user: Doc<"users">) => user.name ?? "Unknown";


import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";
import { Doc } from "../_generated/dataModel";
import { MutationCtx, QueryCtx } from "../_generated/server";

type Ctx = QueryCtx | MutationCtx;

// Must be signed in AND activated AND not disabled.
// Both Super Admins and Managers pass. Use this for anything read-only.
export async function requireUser(ctx: Ctx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new ConvexError("Please sign in.");

  const user = await ctx.db.get(userId);
  if (!user) throw new ConvexError("Account not found.");
  if (user.status !== "active" || !user.role) throw new ConvexError("Your account is not active.");

  return { userId, user };
}

// Same, and must also be a Super Admin. Use this for anything that creates or changes data.
export async function requireSuperAdmin(ctx: Ctx) {
  const result = await requireUser(ctx);
  if (result.user.role !== "superadmin") {
    throw new ConvexError("Only a Super Admin can do this.");
  }
  return result;
}

// The name recorded in audit logs and payments
export const actorName = (user: Doc<"users">) => user.name ?? "Unknown";