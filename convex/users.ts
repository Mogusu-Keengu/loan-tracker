// import { getAuthUserId } from "@convex-dev/auth/server";
// import { ConvexError, v } from "convex/values";
// import { components } from "./_generated/api";
// import { internalMutation, mutation, query } from "./_generated/server";
// import { actorName, requireAdmin } from "./lib/access";
// import { logUserEvent } from "./lib/audit";
// import { roleValidator } from "./schema";

// const MAX_FAILED_CLAIMS = 5;
// const INVITE_DAYS = 7;
// // 8 characters, no I, L, O, 0 or 1 so codes are easy to read out
// const CODE_FORMAT = /^[A-HJKMNP-Z2-9]{8}$/;

// const normalizeCode = (s: string) => s.replace(/[\s-]/g, "").toUpperCase();

// // Called by the auth library when a new account is created. Starts with no access.
// export const createUser = internalMutation({
//   args: {
//     method: v.object({
//       name: v.literal("usernamePassword"),
//       profile: v.object({}),
//     }),
//   },
//   returns: v.id("users"),
//   handler: async (ctx) => {
//     return await ctx.db.insert("users", { status: "pending", failedClaims: 0 });
//   },
// });

// // Who is signed in, and are they allowed in yet?
// export const me = query({
//   args: {},
//   handler: async (ctx) => {
//     const userId = await getAuthUserId(ctx);
//     if (!userId) return null;
//     const user = await ctx.db.get(userId);
//     if (!user) return null;
//     return {
//       id: user._id,
//       name: user.name ?? null,
//       role: user.role ?? null,
//       status: user.status,
//       locked: user.failedClaims >= MAX_FAILED_CLAIMS,
//     };
//   },
// });

// // A new account enters its invite code (or the one-time bootstrap key) to be activated.
// // Expected problems are returned, not thrown, so the attempt counter is saved.
// export const claim = mutation({
//   args: { code: v.string(), name: v.string() },
//   handler: async (ctx, args) => {
//     const userId = await getAuthUserId(ctx);
//     if (!userId) throw new ConvexError("Please sign in.");
//     const user = await ctx.db.get(userId);
//     if (!user) throw new ConvexError("Account not found.");

//     if (user.status === "active") return { ok: true as const };
//     if (user.status === "disabled") {
//       return { ok: false as const, error: "This account has been disabled. Contact the admin." };
//     }
//     if (user.failedClaims >= MAX_FAILED_CLAIMS) {
//       return { ok: false as const, error: "Too many wrong codes. Ask the admin to unlock your account." };
//     }

//     const name = args.name.trim();
//     if (name.length < 2 || name.length > 60) {
//       return { ok: false as const, error: "Enter your full name." };
//     }

//     const code = normalizeCode(args.code);

//     const wrongCode = async () => {
//       const attempts = user.failedClaims + 1;
//       await ctx.db.patch(userId, { failedClaims: attempts });
//       const left = MAX_FAILED_CLAIMS - attempts;
//       return {
//         ok: false as const,
//         error:
//           left > 0
//             ? `That code is not valid or has expired. ${left} attempt(s) left.`
//             : "Too many wrong codes. Ask the admin to unlock your account.",
//       };
//     };

//     // 1) First admin: only works while no admin exists yet
//     const bootstrapKey = normalizeCode(process.env.BOOTSTRAP_KEY ?? "");
//     const adminExists = await ctx.db
//       .query("users")
//       .withIndex("by_role", (q) => q.eq("role", "admin"))
//       .first();
//     if (!adminExists && bootstrapKey.length >= 12 && code === bootstrapKey) {
//       await ctx.db.patch(userId, { name, role: "admin", status: "active", failedClaims: 0 });
//       await logUserEvent(ctx, name, name, "First admin account activated");
//       return { ok: true as const };
//     }

//     // 2) A normal invite
//     const invite = await ctx.db
//       .query("invites")
//       .withIndex("by_code", (q) => q.eq("code", code))
//       .unique();
//     if (!invite || invite.usedBy || invite.expiresAt < Date.now()) return await wrongCode();

//     await ctx.db.patch(invite._id, { usedBy: userId });
//     await ctx.db.patch(userId, { name, role: invite.role, status: "active", failedClaims: 0 });
//     await logUserEvent(ctx, name, name, `Account activated as ${invite.role} (invite for ${invite.label})`);
//     return { ok: true as const };
//   },
// });

// // Admin: create an invite. The browser makes the random code and shows it once.
// export const createInvite = mutation({
//   args: { label: v.string(), role: roleValidator, code: v.string() },
//   handler: async (ctx, args) => {
//     const { user } = await requireAdmin(ctx);

//     const label = args.label.trim();
//     if (label.length < 2 || label.length > 60) throw new ConvexError("Enter who this invite is for.");
//     if (!CODE_FORMAT.test(args.code)) throw new ConvexError("Invalid invite code.");

//     const clash = await ctx.db
//       .query("invites")
//       .withIndex("by_code", (q) => q.eq("code", args.code))
//       .first();
//     if (clash) throw new ConvexError("Please try again.");

//     const expiresAt = Date.now() + INVITE_DAYS * 24 * 60 * 60 * 1000;
//     await ctx.db.insert("invites", {
//       code: args.code,
//       label,
//       role: args.role,
//       expiresAt,
//       createdAt: new Date().toISOString(),
//       createdBy: actorName(user),
//     });
//     await logUserEvent(ctx, actorName(user), label, `Invite created for ${label} as ${args.role}`);
//     return { expiresAt };
//   },
// });

// // Admin: invites, without their codes
// export const listInvites = query({
//   args: {},
//   handler: async (ctx) => {
//     await requireAdmin(ctx);
//     const invites = await ctx.db.query("invites").order("desc").take(50);
//     return invites.map((i) => ({
//       id: i._id,
//       label: i.label,
//       role: i.role,
//       expiresAt: i.expiresAt,
//       state: i.usedBy ? "used" : i.expiresAt < Date.now() ? "expired" : "open",
//     }));
//   },
// });

// export const revokeInvite = mutation({
//   args: { inviteId: v.id("invites") },
//   handler: async (ctx, args) => {
//     const { user } = await requireAdmin(ctx);
//     const invite = await ctx.db.get(args.inviteId);
//     if (!invite) throw new ConvexError("Invite not found.");
//     if (invite.usedBy) throw new ConvexError("This invite was already used.");
//     await ctx.db.delete(args.inviteId);
//     await logUserEvent(ctx, actorName(user), invite.label, `Invite for ${invite.label} cancelled`);
//   },
// });

// // Admin: everyone with an account
// export const listUsers = query({
//   args: {},
//   handler: async (ctx) => {
//     await requireAdmin(ctx);
//     const users = await ctx.db.query("users").collect();
//     return Promise.all(
//       users.map(async (u) => ({
//         id: u._id,
//         name: u.name ?? null,
//         username: await ctx.runQuery(components.authUsername.public.getUsername, { userId: u._id }),
//         role: u.role ?? null,
//         status: u.status,
//         locked: u.failedClaims >= MAX_FAILED_CLAIMS,
//       }))
//     );
//   },
// });

// // Admin: switch someone off or back on. You cannot change your own account.
// export const setUserStatus = mutation({
//   args: { userId: v.id("users"), status: v.union(v.literal("active"), v.literal("disabled")) },
//   handler: async (ctx, args) => {
//     const { userId, user } = await requireAdmin(ctx);
//     if (args.userId === userId) throw new ConvexError("You cannot change your own account.");

//     const target = await ctx.db.get(args.userId);
//     if (!target) throw new ConvexError("User not found.");
//     if (args.status === "active" && !target.role) {
//       throw new ConvexError("This person has not activated their account yet.");
//     }

//     await ctx.db.patch(args.userId, { status: args.status });
//     await logUserEvent(
//       ctx,
//       actorName(user),
//       target.name ?? "Unnamed",
//       args.status === "disabled" ? "Account disabled" : "Account enabled"
//     );
//   },
// });

// export const setUserRole = mutation({
//   args: { userId: v.id("users"), role: roleValidator },
//   handler: async (ctx, args) => {
//     const { userId, user } = await requireAdmin(ctx);
//     if (args.userId === userId) throw new ConvexError("You cannot change your own role.");

//     const target = await ctx.db.get(args.userId);
//     if (!target) throw new ConvexError("User not found.");

//     await ctx.db.patch(args.userId, { role: args.role });
//     await logUserEvent(ctx, actorName(user), target.name ?? "Unnamed", `Role changed to ${args.role}`);
//   },
// });

// // Admin: give a locked account more attempts at entering its code
// export const unlockUser = mutation({
//   args: { userId: v.id("users") },
//   handler: async (ctx, args) => {
//     const { user } = await requireAdmin(ctx);
//     await ctx.db.patch(args.userId, { failedClaims: 0 });
//     await logUserEvent(ctx, actorName(user), "Pending account", "Account unlocked");
//   },
// });



import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import { components } from "./_generated/api";
import { internalMutation, mutation, query } from "./_generated/server";
import { actorName, requireSuperAdmin, requireUser } from "./lib/access";
import { logUserEvent } from "./lib/audit";
import { roleValidator } from "./schema";

const MAX_FAILED_CLAIMS = 5;
const INVITE_DAYS = 7;
// 8 characters, no I, L, O, 0 or 1 so codes are easy to read out
const CODE_FORMAT = /^[A-HJKMNP-Z2-9]{8}$/;

const normalizeCode = (s: string) => s.replace(/[\s-]/g, "").toUpperCase();

// Called by the auth library when a new account is created. Starts with no access.
export const createUser = internalMutation({
  args: {
    method: v.object({
      name: v.literal("usernamePassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    return await ctx.db.insert("users", { status: "pending", failedClaims: 0 });
  },
});

// ONE-TIME: renames the old roles (admin -> superadmin, staff -> manager) in existing data.
// Run it once from the Convex dashboard (Functions -> users:migrateRoles -> Run), then delete it.
export const migrateRoles = internalMutation({
  args: {},
  handler: async (ctx) => {
    let users = 0;
    let invites = 0;
    for (const u of await ctx.db.query("users").collect()) {
      if (u.role === "admin") { await ctx.db.patch(u._id, { role: "superadmin" }); users++; }
      else if (u.role === "staff") { await ctx.db.patch(u._id, { role: "manager" }); users++; }
    }
    for (const i of await ctx.db.query("invites").collect()) {
      if (i.role === "admin") { await ctx.db.patch(i._id, { role: "superadmin" }); invites++; }
      else if (i.role === "staff") { await ctx.db.patch(i._id, { role: "manager" }); invites++; }
    }
    return { users, invites };
  },
});

// Who is signed in, and are they allowed in yet?
export const me = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get(userId);
    if (!user) return null;
    return {
      id: user._id,
      name: user.name ?? null,
      role: user.role ?? null,
      status: user.status,
      locked: user.failedClaims >= MAX_FAILED_CLAIMS,
    };
  },
});

// A new account enters its invite code (or the one-time bootstrap key) to be activated.
// Expected problems are returned, not thrown, so the attempt counter is saved.
export const claim = mutation({
  args: { code: v.string(), name: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Please sign in.");
    const user = await ctx.db.get(userId);
    if (!user) throw new ConvexError("Account not found.");

    if (user.status === "active") return { ok: true as const };
    if (user.status === "disabled") {
      return { ok: false as const, error: "This account has been disabled. Contact the admin." };
    }
    if (user.failedClaims >= MAX_FAILED_CLAIMS) {
      return { ok: false as const, error: "Too many wrong codes. Ask the admin to unlock your account." };
    }

    const name = args.name.trim();
    if (name.length < 2 || name.length > 60) {
      return { ok: false as const, error: "Enter your full name." };
    }

    const code = normalizeCode(args.code);

    const wrongCode = async () => {
      const attempts = user.failedClaims + 1;
      await ctx.db.patch(userId, { failedClaims: attempts });
      const left = MAX_FAILED_CLAIMS - attempts;
      return {
        ok: false as const,
        error:
          left > 0
            ? `That code is not valid or has expired. ${left} attempt(s) left.`
            : "Too many wrong codes. Ask the admin to unlock your account.",
      };
    };

    // 1) First Super Admin: only works while no Super Admin exists yet
    const bootstrapKey = normalizeCode(process.env.BOOTSTRAP_KEY ?? "");
    const superAdminExists = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "superadmin"))
      .first();
    if (!superAdminExists && bootstrapKey.length >= 12 && code === bootstrapKey) {
      await ctx.db.patch(userId, { name, role: "superadmin", status: "active", failedClaims: 0 });
      await logUserEvent(ctx, name, name, "First Super Admin account activated");
      return { ok: true as const };
    }

    // 2) A normal invite
    const invite = await ctx.db
      .query("invites")
      .withIndex("by_code", (q) => q.eq("code", code))
      .unique();
    if (!invite || invite.usedBy || invite.expiresAt < Date.now()) return await wrongCode();

    await ctx.db.patch(invite._id, { usedBy: userId });
    await ctx.db.patch(userId, { name, role: invite.role, status: "active", failedClaims: 0 });
    await logUserEvent(ctx, name, name, `Account activated as ${invite.role} (invite for ${invite.label})`);
    return { ok: true as const };
  },
});

// Super Admin: create an invite. The browser makes the random code and shows it once.
export const createInvite = mutation({
  args: { label: v.string(), role: roleValidator, code: v.string() },
  handler: async (ctx, args) => {
    const { user } = await requireSuperAdmin(ctx);

    const label = args.label.trim();
    if (label.length < 2 || label.length > 60) throw new ConvexError("Enter who this invite is for.");
    if (!CODE_FORMAT.test(args.code)) throw new ConvexError("Invalid invite code.");

    const clash = await ctx.db
      .query("invites")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .first();
    if (clash) throw new ConvexError("Please try again.");

    const expiresAt = Date.now() + INVITE_DAYS * 24 * 60 * 60 * 1000;
    await ctx.db.insert("invites", {
      code: args.code,
      label,
      role: args.role,
      expiresAt,
      createdAt: new Date().toISOString(),
      createdBy: actorName(user),
    });
    await logUserEvent(ctx, actorName(user), label, `Invite created for ${label} as ${args.role}`);
    return { expiresAt };
  },
});

// Everyone active can see invites (without their codes). Only Super Admins can change them.
export const listInvites = query({
  args: {},
  handler: async (ctx) => {
    await requireUser(ctx);
    const invites = await ctx.db.query("invites").order("desc").take(50);
    return invites.map((i) => ({
      id: i._id,
      label: i.label,
      role: i.role,
      expiresAt: i.expiresAt,
      state: i.usedBy ? "used" : i.expiresAt < Date.now() ? "expired" : "open",
    }));
  },
});

export const revokeInvite = mutation({
  args: { inviteId: v.id("invites") },
  handler: async (ctx, args) => {
    const { user } = await requireSuperAdmin(ctx);
    const invite = await ctx.db.get(args.inviteId);
    if (!invite) throw new ConvexError("Invite not found.");
    if (invite.usedBy) throw new ConvexError("This invite was already used.");
    await ctx.db.delete(args.inviteId);
    await logUserEvent(ctx, actorName(user), invite.label, `Invite for ${invite.label} cancelled`);
  },
});

// Everyone active can see the team list (read-only for Managers)
export const listUsers = query({
  args: {},
  handler: async (ctx) => {
    await requireUser(ctx);
    const users = await ctx.db.query("users").collect();
    return Promise.all(
      users.map(async (u) => ({
        id: u._id,
        name: u.name ?? null,
        username: await ctx.runQuery(components.authUsername.public.getUsername, { userId: u._id }),
        role: u.role ?? null,
        status: u.status,
        locked: u.failedClaims >= MAX_FAILED_CLAIMS,
      }))
    );
  },
});

// Super Admin: switch someone off or back on. You cannot change your own account.
export const setUserStatus = mutation({
  args: { userId: v.id("users"), status: v.union(v.literal("active"), v.literal("disabled")) },
  handler: async (ctx, args) => {
    const { userId, user } = await requireSuperAdmin(ctx);
    if (args.userId === userId) throw new ConvexError("You cannot change your own account.");

    const target = await ctx.db.get(args.userId);
    if (!target) throw new ConvexError("User not found.");
    if (args.status === "active" && !target.role) {
      throw new ConvexError("This person has not activated their account yet.");
    }

    await ctx.db.patch(args.userId, { status: args.status });
    await logUserEvent(
      ctx,
      actorName(user),
      target.name ?? "Unnamed",
      args.status === "disabled" ? "Account disabled" : "Account enabled"
    );
  },
});

export const setUserRole = mutation({
  args: { userId: v.id("users"), role: roleValidator },
  handler: async (ctx, args) => {
    const { userId, user } = await requireSuperAdmin(ctx);
    if (args.userId === userId) throw new ConvexError("You cannot change your own role.");

    const target = await ctx.db.get(args.userId);
    if (!target) throw new ConvexError("User not found.");

    await ctx.db.patch(args.userId, { role: args.role });
    await logUserEvent(ctx, actorName(user), target.name ?? "Unnamed", `Role changed to ${args.role}`);
  },
});

// Super Admin: give a locked account more attempts at entering its code
export const unlockUser = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const { user } = await requireSuperAdmin(ctx);
    await ctx.db.patch(args.userId, { failedClaims: 0 });
    await logUserEvent(ctx, actorName(user), "Pending account", "Account unlocked");
  },
});