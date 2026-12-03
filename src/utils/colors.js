// Every amount in the app takes its colour from here.
// Change a colour once and it updates on every page.

export const AMOUNT_COLORS = {
  capital:   { text: "text-violet-300",  card: "from-violet-500/30" },  // capital out, loan amount
  lent:      { text: "text-sky-300",     card: "from-sky-400/30" },     // total lent so far
  interest:  { text: "text-emerald-300", card: "from-emerald-400/30" }, // interest earned, yield
  fee:       { text: "text-yellow-300",  card: "from-yellow-400/30" },  // legal fees
  collected: { text: "text-teal-300",    card: "from-teal-400/30" },    // paid / collected
  pending:   { text: "text-orange-300",  card: "from-orange-400/30" },  // remaining / still to collect
  overdue:   { text: "text-rose-300",    card: "from-rose-500/30" },    // overdue, capital at risk
  flight:    { text: "text-fuchsia-300", card: "from-fuchsia-500/30" }, // flight risk
  critical:  { text: "text-red-400",     card: "from-red-600/40" },     // critical flight risk
  neutral:   { text: "text-white",       card: "from-white/10" },       // counts
};

// Hex versions for the charts
export const CHART_COLORS = {
  capital: "#a78bfa",
  lent: "#38bdf8",
  interest: "#34d399",
  collected: "#2dd4bf",
  pending: "#fb923c",
  overdue: "#fb7185",
  flight: "#e879f9",
  critical: "#ef4444",
};