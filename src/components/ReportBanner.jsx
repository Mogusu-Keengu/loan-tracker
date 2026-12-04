import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useLoans } from "../context/LoanContext";
import { analyseLoan } from "../utils/loanMath";
import { addWeeks, getMonday, weekTitle } from "../utils/week";

export default function ReportBanner({ onGo }) {
  const { loans } = useLoans();
  const reports = useQuery(api.reports.list);

  if (reports === undefined) return null;

  // Nothing to report when no loans are active
  const hasActive = loans.some((l) => analyseLoan(l).status !== "completed");
  if (!hasActive) return null;

  const thisWeek = getMonday();
  if (reports.some((r) => r.weekStart === thisWeek)) return null;

  const isMonday = new Date().getDay() === 1;

  // Last week was missed if the system has been used before but last week has no report
  const lastWeek = addWeeks(thisWeek, -1);
  const lastWeekMissed =
    reports.some((r) => r.weekStart < lastWeek) && !reports.some((r) => r.weekStart === lastWeek);

  const style = isMonday
    ? "bg-amber-400/20 ring-amber-300/50 text-amber-100"
    : "bg-rose-500/20 ring-rose-400/60 text-rose-100";

  return (
    <div role="alert" className={`mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ring-1 ${style}`}>
      <div>
        <p className="font-bold">
          {isMonday
            ? "You need to download the weekly report."
            : "Delayed download of report. Please download it now."}
        </p>
        <p className="text-sm opacity-90">
          {isMonday
            ? `${weekTitle(thisWeek)} is ready. Click here to go to the Reports page.`
            : `${weekTitle(thisWeek)} was due on Monday and has not been downloaded yet.`}
          {lastWeekMissed && ` Last week's report (${weekTitle(lastWeek)}) was also missed.`}
        </p>
      </div>
      <button onClick={onGo} className="rounded-xl bg-white/20 px-4 py-2 font-semibold hover:bg-white/30">
        Go to Reports
      </button>
    </div>
  );
}