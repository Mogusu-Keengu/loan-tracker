import { ConvexError } from "convex/values";

// Shows the server's message when it sent one, otherwise a generic one
export const errorText = (err) =>
  err instanceof ConvexError ? String(err.data) : "Something went wrong. Please try again.";