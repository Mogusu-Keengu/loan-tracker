const LEVEL_STYLES = {
  low: "bg-emerald-400/15 ring-emerald-300/40 text-emerald-200",
  medium: "bg-orange-400/15 ring-orange-300/40 text-orange-200",
  high: "bg-rose-500/20 ring-rose-400/50 text-rose-200",
};

export default function BorrowerCaution({ check }) {
  if (!check) return null;

  return (
    <div className="space-y-2" role="status">
      {check.warnings.length > 0 && (
        <div className="rounded-xl bg-rose-500/20 p-3 text-sm ring-1 ring-rose-400/50">
          <p className="font-bold text-rose-200">Caution: this ID number has borrowed before</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-rose-100">
            {check.warnings.map((w) => <li key={w}>{w}</li>)}
          </ul>
        </div>
      )}

      <div className={`rounded-xl p-3 text-sm ring-1 ${LEVEL_STYLES[check.level]}`}>
        <p className="font-bold">
          {check.goodHistory
            ? "Has had a good history of payments before"
            : `Risk of lending again: ${check.riskPct}% (${check.level})`}
        </p>
        <p className="text-xs opacity-80">
          {check.loansCount} previous loan{check.loansCount > 1 ? "s" : ""}, {check.completedCount} fully repaid
          {check.goodHistory && ` · Risk score ${check.riskPct}%`}
        </p>
        {check.reasons.length > 0 && (
          <ul className="mt-1 list-disc pl-5">
            {check.reasons.map((r) => <li key={r}>{r}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}