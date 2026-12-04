import { downloadFromUrl } from "../utils/download";
import { dateTimeLabel, money } from "../utils/format";
import { weekRange, weekTitle } from "../utils/week";

export default function ReportRow({ row }) {
  const missed = row.type === "missed";

  return (
    <div className={`glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ${missed ? "bg-rose-500/10" : ""}`}>
      <div>
        <p className="font-bold">{weekTitle(row.weekStart)}</p>
        <p className="text-xs text-white/60">{weekRange(row.weekStart)}</p>
        {missed ? (
          <p className="mt-1 text-sm text-rose-300">Missed. No report was downloaded this week.</p>
        ) : (
          <p className="mt-1 text-sm text-white/70">
            Saved {dateTimeLabel(row.generatedAt)} by {row.generatedBy} · {row.activeLoans} active loans ·{" "}
            <span className="text-orange-300">{money(row.totalOwed)} left</span>
            {row.overdueAmount > 0 && <span className="text-rose-300"> · {money(row.overdueAmount)} overdue</span>}
          </p>
        )}
      </div>

      {!missed && (
        <button
          onClick={() => downloadFromUrl(row.url, row.fileName)}
          disabled={!row.url}
          className="rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 py-2 text-sm font-bold text-[#0a0e1f] disabled:opacity-40"
        >
          Download Excel
        </button>
      )}
    </div>
  );
}