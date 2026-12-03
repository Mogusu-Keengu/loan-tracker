import StatusBadge from "./StatusBadge";
import { money, dateLabel } from "../utils/format";
import { INTEREST_TYPES } from "../utils/loanMath";
import { AMOUNT_COLORS } from "../utils/colors";

const EDGE = { overdue: "border-l-rose-500", "due-soon": "border-l-amber-400", upcoming: "border-l-cyan-400", completed: "border-l-emerald-400" };

export default function LoanRow({ row, onOpen }) {
  const { loan } = row;
  return (
    <button onClick={() => onOpen(loan.id)}
      className={`glass w-full rounded-2xl border-l-4 p-4 text-left transition hover:bg-white/10 ${EDGE[row.status]} ${row.status === "overdue" ? "bg-rose-500/10" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-bold">{loan.borrower}</p>
          <p className="text-xs text-white/60">{loan.id} · Created {dateLabel(loan.createdAt)} · {INTEREST_TYPES[loan.interestType]}</p>
        </div>
        <StatusBadge analysis={row} />
      </div>
      {/* <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <div><p className="text-xs text-white/60">Loan</p>{money(loan.principal)}</div>
        <div><p className="text-xs text-white/60">Paid</p><span className="text-emerald-300">{money(row.paid)}</span></div>
        <div><p className="text-xs text-white/60">Remaining</p><span className={row.status === "overdue" ? "text-rose-300" : ""}>{money(row.balance)}</span></div>
      </div> */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <div><p className="text-xs text-white/60">Loan</p><span className={AMOUNT_COLORS.capital.text}>{money(loan.principal)}</span></div>
        <div><p className="text-xs text-white/60">Paid</p><span className={AMOUNT_COLORS.collected.text}>{money(row.paid)}</span></div>
        <div>
          <p className="text-xs text-white/60">Remaining</p>
          <span className={row.status === "overdue" ? AMOUNT_COLORS.overdue.text : AMOUNT_COLORS.pending.text}>{money(row.balance)}</span>
        </div>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400" style={{ width: `${row.progress}%` }} />
      </div>
    </button>
  );
}
