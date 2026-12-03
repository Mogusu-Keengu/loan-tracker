// Small formatting helpers shared across the app.

export const money = (n) =>
  "KES " + Math.round(n || 0).toLocaleString("en-KE");

export const pct = (n) => `${(n || 0).toFixed(1)}%`;

export const dateLabel = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export const dateTimeLabel = (d) =>
  new Date(d).toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });

// Date helpers (all work on "YYYY-MM-DD" strings or Date objects)

// Returns "" for an invalid date instead of crashing the app
export const toISO = (d) => {
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

// Adds months but keeps the day, or the last day of the month when it doesn't exist
export const addMonths = (d, n) => {
  const x = new Date(d);
  const day = x.getDate();
  x.setDate(1);
  x.setMonth(x.getMonth() + n);
  const lastDay = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
  x.setDate(Math.min(day, lastDay));
  return x;
};

export const daysBetween = (a, b) =>
  Math.round((new Date(toISO(a)) - new Date(toISO(b))) / 86400000);