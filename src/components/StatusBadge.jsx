// const STYLES = {
//   overdue: "bg-rose-500/25 text-rose-200 ring-rose-400/50",
//   "due-soon": "bg-amber-400/25 text-amber-200 ring-amber-300/50",
//   upcoming: "bg-cyan-400/20 text-cyan-200 ring-cyan-300/40",
//   completed: "bg-emerald-400/25 text-emerald-200 ring-emerald-300/50",
// };

// // Turns a loan analysis into the short message shown on rows and cards.
// export function statusText(a) {
//   if (a.status === "overdue") return `Overdue ${a.daysOverdue} day${a.daysOverdue > 1 ? "s" : ""}`;
//   if (a.status === "completed") return "Fully paid";
//   if (a.daysToNext === 0) return "Due today";
//   return `${a.daysToNext} days to next payment`;
// }

// export default function StatusBadge({ analysis }) {
//   return (
//     <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ring-1 ${STYLES[analysis.status]}`}>
//       {statusText(analysis)}
//     </span>
//   );
// }


import { RISK_TIERS } from "../utils/loanMath";

const STYLES = {
  overdue: "bg-rose-500/25 text-rose-200 ring-rose-400/50",
  "due-soon": "bg-amber-400/25 text-amber-200 ring-amber-300/50",
  upcoming: "bg-cyan-400/20 text-cyan-200 ring-cyan-300/40",
  completed: "bg-emerald-400/25 text-emerald-200 ring-emerald-300/50",
};

const RISK_STYLES = {
  flight: "bg-fuchsia-500/25 text-fuchsia-200 ring-fuchsia-400/50",
  critical: "bg-red-600/35 text-red-200 ring-red-400/60",
};

// Turns a loan analysis into the short message shown on rows and cards.
export function statusText(a) {
  if (a.status === "overdue") return `Overdue ${a.daysOverdue} day${a.daysOverdue > 1 ? "s" : ""}`;
  if (a.status === "completed") return "Fully paid";
  if (a.daysToNext === 0) return "Due today";
  return `${a.daysToNext} days to next payment`;
}

export default function StatusBadge({ analysis }) {
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ring-1 ${STYLES[analysis.status]}`}>
        {statusText(analysis)}
      </span>
      {analysis.riskTier && (
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ring-1 ${RISK_STYLES[analysis.riskTier]}`}>
          {RISK_TIERS[analysis.riskTier].label}
        </span>
      )}
    </span>
  );
}