import { useState } from "react";
import GlassCard from "../components/GlassCard";
import { useLoans } from "../context/LoanContext";
import { money, dateTimeLabel } from "../utils/format";

// const FILTERS = [{ id: "all", label: "All" }, { id: "PAYMENT_RECORDED", label: "Payments" }, { id: "LOAN_CREATED", label: "New loans" }];
// const ACTION_LABEL = { PAYMENT_RECORDED: ["Payment recorded", "bg-emerald-400/20 text-emerald-200"], LOAN_CREATED: ["Loan created", "bg-violet-500/25 text-violet-200"] };
const FILTERS = [
  { id: "all", label: "All" },
  { id: "PAYMENT_RECORDED", label: "Payments" },
  { id: "LOAN_CREATED", label: "New loans" },
  { id: "USER_EVENT", label: "Users" },
];

const ACTION_LABEL = {
  PAYMENT_RECORDED: ["Payment recorded", "bg-emerald-400/20 text-emerald-200"],
  LOAN_CREATED: ["Loan created", "bg-violet-500/25 text-violet-200"],
  USER_EVENT: ["User change", "bg-sky-400/20 text-sky-200"],
};

export default function AuditLog() {
  const { audit } = useLoans();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const rows = audit.filter((a) => (filter === "all" || a.action === filter) && a.borrower.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="space-y-5">
      <header>
        <h2 className="text-3xl font-extrabold">Audit log</h2>
        <p className="text-white/60">Every loan and payment, who recorded it and how. Entries cannot be edited.</p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="glass flex rounded-xl p-1">
          {FILTERS.map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)} className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${filter === f.id ? "bg-white/20" : "text-white/70"}`}>{f.label}</button>
          ))}
        </div>
        <input className="input max-w-xs" placeholder="Search by borrower" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search audit log" />
      </div>

      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-white/60"><tr className="border-b border-white/10"><th className="p-3">When</th><th>Action</th><th>Borrower</th><th>Amount</th><th>Method</th><th>Reference</th><th>By</th><th>Note</th></tr></thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="p-3 whitespace-nowrap">{dateTimeLabel(a.at)}</td>
                <td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ACTION_LABEL[a.action][1]}`}>{ACTION_LABEL[a.action][0]}</span></td>
                <td className="font-semibold">{a.borrower}</td>
                <td className="font-bold">{money(a.amount)}</td>
                <td>{a.method}</td><td className="font-mono text-xs">{a.reference}</td><td>{a.actor}</td><td className="text-white/60">{a.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-4 text-white/60">No activity matches.</p>}
      </GlassCard>
    </div>
  );
}
