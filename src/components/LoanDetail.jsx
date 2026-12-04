// import RepaymentForm from "./RepaymentForm";
// import StatusBadge from "./StatusBadge";
// import { analyseLoan, INTEREST_TYPES } from "../utils/loanMath";
// import { AMOUNT_COLORS } from "../utils/colors";
// import { money, dateLabel, dateTimeLabel } from "../utils/format";
// import { useLoans } from "../context/LoanContext";

// function Info({ label, value, tone = "" }) {
//   return (
//     <div>
//       <p className="text-xs text-white/60">{label}</p>
//       <p className={`font-bold ${tone}`}>{value}</p>
//     </div>
//   );
// }

// export default function LoanDetail({ loan }) {
//   const { canEdit } = useLoans();
//   const a = analyseLoan(loan);
//   const payments = [...loan.payments].reverse();
//   const remainingTone = a.status === "overdue" ? AMOUNT_COLORS.overdue.text : AMOUNT_COLORS.pending.text;

//   return (
//     <div className="space-y-5">
//       <div className="flex flex-wrap items-center justify-between gap-2">
//         {/* <p className="text-sm text-white/70">
//           {loan.phone} · {INTEREST_TYPES[loan.interestType]} at {loan.rate}% · {loan.termMonths} months
//         </p> */}
//         <p className="text-sm text-white/70">
//           ID {loan.idNumber ?? "-"} · {loan.phone} · {INTEREST_TYPES[loan.interestType]} at {loan.rate}% · Legal fee {loan.legalFeePct ?? 0}% ({money(a.legalFee)}) · {loan.termMonths} months
//         </p>
//         <StatusBadge analysis={a} />
//       </div>

//       <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
//         <Info label="Loan amount" value={money(loan.principal)} tone={AMOUNT_COLORS.capital.text} />
//         <Info label="Total to repay" value={money(a.total)} />
//         <Info label="Paid so far" value={money(a.paid)} tone={AMOUNT_COLORS.collected.text} />
//         <Info label="Remaining" value={money(a.balance)} tone={remainingTone} />
//       </div>

//       <div>
//         <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
//           <div
//             className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
//             style={{ width: `${a.progress}%` }}
//           />
//         </div>
//         <p className="mt-1 text-xs text-white/60">
//           {a.progress.toFixed(0)}% repaid · Instalment {money(a.instalment)}
//           {a.status === "overdue" && (
//             <span className={AMOUNT_COLORS.overdue.text}> · Overdue by {money(a.overdueAmount)}</span>
//           )}
//         </p>
//       </div>

//       {a.status !== "completed" && (
//         <RepaymentForm loanId={loan.id} balance={a.balance} instalment={a.instalment} />
//       )}

//       <div>
//         <h3 className="mb-2 font-bold">Repayment history</h3>
//         {payments.length === 0 ? (
//           <p className="rounded-xl bg-white/5 p-3 text-sm text-white/60">No repayments yet.</p>
//         ) : (
//           <ul className="space-y-2">
//             {payments.map((p) => (
//               <li key={p.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm">
//                 <span>
//                   {dateTimeLabel(p.date)} · {p.method} · {p.reference}
//                 </span>
//                 <b className={AMOUNT_COLORS.collected.text}>{money(p.amount)}</b>
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       <div>
//         <h3 className="mb-2 font-bold">Payment schedule</h3>
//         <div className="grid gap-2 sm:grid-cols-3">
//           {a.schedule.map((s) => {
//             const settled = a.paid >= s.cumulativeDue - 0.5;
//             return (
//               <div
//                 key={s.number}
//                 className={`rounded-xl p-3 text-sm ring-1 ${
//                   settled ? "bg-emerald-400/15 ring-emerald-300/40" : "bg-white/5 ring-white/10"
//                 }`}
//               >
//                 <p className="font-semibold">
//                   Instalment {s.number} {settled && "✓"}
//                 </p>
//                 <p className="text-white/70">Due {dateLabel(s.dueDate)}</p>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     </div>
//   );
// }

import RepaymentForm from "./RepaymentForm";
import StatusBadge from "./StatusBadge";
import { useLoans } from "../context/LoanContext";
import { analyseLoan, INTEREST_TYPES } from "../utils/loanMath";
import { AMOUNT_COLORS } from "../utils/colors";
import { money, dateLabel, dateTimeLabel } from "../utils/format";

function Info({ label, value, tone = "" }) {
  return (
    <div>
      <p className="text-xs text-white/60">{label}</p>
      <p className={`font-bold ${tone}`}>{value}</p>
    </div>
  );
}

export default function LoanDetail({ loan }) {
  const { canEdit } = useLoans();
  const a = analyseLoan(loan);
  const payments = [...loan.payments].reverse();
  const remainingTone = a.status === "overdue" ? AMOUNT_COLORS.overdue.text : AMOUNT_COLORS.pending.text;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-white/70">
          ID {loan.idNumber ?? "-"} · {loan.phone} · {INTEREST_TYPES[loan.interestType]} at {loan.rate}% · Legal fee {loan.legalFeePct ?? 0}% ({money(a.legalFee)}) · {loan.termMonths} months
        </p>
        <StatusBadge analysis={a} />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Info label="Loan amount" value={money(loan.principal)} tone={AMOUNT_COLORS.capital.text} />
        <Info label="Total to repay" value={money(a.total)} />
        <Info label="Paid so far" value={money(a.paid)} tone={AMOUNT_COLORS.collected.text} />
        <Info label="Remaining" value={money(a.balance)} tone={remainingTone} />
      </div>

      <div>
        <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
            style={{ width: `${a.progress}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-white/60">
          {a.progress.toFixed(0)}% repaid · Instalment {money(a.instalment)}
          {a.status === "overdue" && (
            <span className={AMOUNT_COLORS.overdue.text}> · Overdue by {money(a.overdueAmount)}</span>
          )}
        </p>
      </div>

      {/* Only Super Admins can record repayments (the server enforces this too) */}
      {a.status !== "completed" && canEdit && (
        <RepaymentForm loanId={loan.id} balance={a.balance} instalment={a.instalment} />
      )}

      <div>
        <h3 className="mb-2 font-bold">Repayment history</h3>
        {payments.length === 0 ? (
          <p className="rounded-xl bg-white/5 p-3 text-sm text-white/60">No repayments yet.</p>
        ) : (
          <ul className="space-y-2">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm">
                <span>
                  {dateTimeLabel(p.date)} · {p.method} · {p.reference}
                </span>
                <b className={AMOUNT_COLORS.collected.text}>{money(p.amount)}</b>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="mb-2 font-bold">Payment schedule</h3>
        <div className="grid gap-2 sm:grid-cols-3">
          {a.schedule.map((s) => {
            const settled = a.paid >= s.cumulativeDue - 0.5;
            return (
              <div
                key={s.number}
                className={`rounded-xl p-3 text-sm ring-1 ${
                  settled ? "bg-emerald-400/15 ring-emerald-300/40" : "bg-white/5 ring-white/10"
                }`}
              >
                <p className="font-semibold">
                  Instalment {s.number} {settled && "✓"}
                </p>
                <p className="text-white/70">Due {dateLabel(s.dueDate)}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}