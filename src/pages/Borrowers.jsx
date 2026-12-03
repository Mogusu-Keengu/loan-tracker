import { useMemo, useState } from "react";
import LoanRow from "../components/LoanRow";
import { useLoans } from "../context/LoanContext";
import { analysePortfolio } from "../utils/loanMath";

const TABS = [{ id: "active", label: "Active loans" }, { id: "completed", label: "Completed" }];

export default function Borrowers({ onOpenLoan }) {
  const { loans } = useLoans();
  const [tab, setTab] = useState("active");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const { active, completed } = analysePortfolio(loans);
    const list = tab === "active" ? active : completed;
    return list
      .filter((r) => r.loan.borrower.toLowerCase().includes(query.trim().toLowerCase()))
      // Oldest loans first
      .sort((a, b) => new Date(a.loan.createdAt) - new Date(b.loan.createdAt));
  }, [loans, tab, query]);

  return (
    <div className="space-y-5">
      <header>
        <h2 className="text-3xl font-extrabold">Borrowers</h2>
        <p className="text-white/60">Oldest loans first. Tap a loan to record a repayment or see its history.</p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="glass flex rounded-xl p-1">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${tab === t.id ? "bg-gradient-to-r from-violet-500 to-cyan-500 text-white" : "text-white/70"}`}>
              {t.label}
            </button>
          ))}
        </div>
        <input className="input max-w-xs" placeholder="Search by name" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search borrowers by name" />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {rows.map((r) => <LoanRow key={r.loan.id} row={r} onOpen={onOpenLoan} />)}
      </div>
      {rows.length === 0 && <p className="text-white/60">{query ? "No borrower matches that name." : "No loans in this tab yet."}</p>}
    </div>
  );
}
