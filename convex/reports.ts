



import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
// import { actorName, requireAdmin } from "./lib/access";
import { actorName, requireSuperAdmin, requireUser } from "./lib/access";
const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

// Step 1 of saving: ask Convex for a place to upload the Excel file
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireSuperAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

// Step 2: record the uploaded file against its week
export const save = mutation({
  args: {
    weekStart: v.string(),
    weekNumber: v.number(),
    year: v.number(),
    fileName: v.string(),
    storageId: v.id("_storage"),
    activeLoans: v.number(),
    totalOwed: v.number(),
    overdueAmount: v.number(),
  },
  handler: async (ctx, args) => {
    const { user } = await requireSuperAdmin(ctx);

    // A report week always starts on a Monday
    const isMonday = DATE_FORMAT.test(args.weekStart) && new Date(`${args.weekStart}T00:00:00Z`).getUTCDay() === 1;
    if (!isMonday) throw new ConvexError("Invalid report week.");
    if (args.fileName.length === 0 || args.fileName.length > 120) throw new ConvexError("Invalid file name.");

    const uploaded = await ctx.db.system.get(args.storageId);
    if (!uploaded) throw new ConvexError("The uploaded file was not found.");

    // One report per week: keep the first one, discard the duplicate upload
    const existing = await ctx.db
      .query("reports")
      .withIndex("by_weekStart", (q) => q.eq("weekStart", args.weekStart))
      .first();
    if (existing) {
      await ctx.storage.delete(args.storageId);
      return { saved: false };
    }

    await ctx.db.insert("reports", {
      ...args,
      generatedAt: new Date().toISOString(),
      generatedBy: actorName(user),
    });
    return { saved: true };
  },
});

// Admins only. Newest week first. There is deliberately no function to edit or delete reports.
export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireUser(ctx);
    const rows = await ctx.db.query("reports").withIndex("by_weekStart").order("desc").collect();
    return Promise.all(
      rows.map(async (r) => ({
        id: r._id,
        weekStart: r.weekStart,
        weekNumber: r.weekNumber,
        year: r.year,
        fileName: r.fileName,
        generatedAt: r.generatedAt,
        generatedBy: r.generatedBy,
        activeLoans: r.activeLoans,
        totalOwed: r.totalOwed,
        overdueAmount: r.overdueAmount,
        url: await ctx.storage.getUrl(r.storageId),
      }))
    );
  },
});