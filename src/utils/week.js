const pad = (n) => String(n).padStart(2, "0");

// Local date as YYYY-MM-DD (not UTC, so late-night dates stay correct)
export const localISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const parse = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

// The Monday of the week a date falls in
export const getMonday = (date = new Date()) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return localISO(d);
};

export const addWeeks = (iso, n) => {
  const d = parse(iso);
  d.setDate(d.getDate() + 7 * n);
  return localISO(d);
};

// ISO week number, so every Monday gets a stable "Week N"
export function isoWeek(mondayISO) {
  const thursday = parse(mondayISO);
  thursday.setDate(thursday.getDate() + 3);
  const firstThursday = new Date(thursday.getFullYear(), 0, 4);
  firstThursday.setDate(firstThursday.getDate() - ((firstThursday.getDay() + 6) % 7) + 3);
  return {
    week: 1 + Math.round((thursday - firstThursday) / (7 * 86400000)),
    year: thursday.getFullYear(),
  };
}

export const weekTitle = (mondayISO) => {
  const { week, year } = isoWeek(mondayISO);
  return `Week ${week}, ${year}`;
};

// e.g. "30 Nov to 06 Dec"
export const weekRange = (mondayISO) => {
  const start = parse(mondayISO);
  const end = parse(addWeeks(mondayISO, 1));
  end.setDate(end.getDate() - 1);
  const label = (d) => d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
  return `${label(start)} to ${label(end)}`;
};

// Weeks since the first saved report that have no report (current week excluded)
export function missedWeeks(reports, thisMonday) {
  if (reports.length === 0) return [];
  const have = new Set(reports.map((r) => r.weekStart));
  const first = reports.reduce((min, r) => (r.weekStart < min ? r.weekStart : min), reports[0].weekStart);
  const missed = [];
  for (let w = first; w < thisMonday; w = addWeeks(w, 1)) {
    if (!have.has(w)) missed.push(w);
  }
  return missed;
}