import { useMemo } from "react";
import StatCard from "../components/StatCard";
import GlassCard from "../components/GlassCard";
import { CashflowChart, StatusChart, InterestModelChart } from "../components/DashboardCharts";
import { useLoans } from "../context/LoanContext";
import { analysePortfolio } from "../utils/loanMath";
import { money, pct, dateLabel } from "../utils/format";
import { CHART_COLORS } from "../utils/colors";

export default function Dashboard({ onOpenLoan }) {
  const { loans } = useLoans();
  const p = useMemo(() => analysePortfolio(loans), [loans]);

  const overdueList = [...p.overdue].sort((a, b) => b.overdueAmount - a.overdueAmount);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-3xl font-extrabold">Analytics</h2>
        <p className="text-white/60">Live view of your whole loan book.</p>
      </header>


      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard kind="capital" label="Capital out now" value={money(p.capitalOut)} hint="Principal not yet recovered" />
        <StatCard kind="lent" label="Total lent so far" value={money(p.disbursed)} hint={`${p.rows.length} loans · avg ${money(p.avgLoan)}`} />
        <StatCard kind="interest" label="Interest earned" value={money(p.interestEarned)} hint={`Of ${money(p.expectedInterest)} expected`} />
        <StatCard kind="fee" label="Legal fees earned" value={money(p.legalFeesEarned)} hint={`Of ${money(p.expectedLegalFees)} expected`} />
        <StatCard kind="overdue" label="Overdue balance" value={money(p.overdueBalance)} hint={`${p.overdue.length} borrower(s) behind`} />
        {/* <StatCard kind="flight" label="Flight risk" value={p.flightRisk.length} hint={`${money(p.flightRiskBalance)} owed · 3 to 6 months overdue`} /> */}
        {/* <StatCard kind="critical" label="Critical flight risk" value={p.criticalRisk.length} hint={`${money(p.criticalRiskBalance)} owed · 6+ months overdue`} /> */}
        <StatCard
          kind="flight"
          label="Flight risk amount"
          value={money(p.flightRiskBalance)}
          hint={`${p.flightRisk.length} borrower(s) · 3 to 6 months overdue · capital ${money(p.flightRiskCapital)}`}
        />
        <StatCard
          kind="critical"
          label="Critical flight risk amount"
          value={money(p.criticalRiskBalance)}
          hint={`${p.criticalRisk.length} borrower(s) · 6+ months overdue · capital ${money(p.criticalRiskCapital)}`}
        />
        <StatCard kind="collected" label="Total collected" value={money(p.collected)} hint={`${pct(p.collectionRate)} of everything due`} />
        <StatCard kind="pending" label="Still to collect" value={money(p.outstanding)} hint="Principal, interest and legal fees" />
        <StatCard kind="interest" label="Yield earned" value={pct(p.yieldPct)} hint={`Expected ${pct(p.expectedYieldPct)} on capital lent`} />
        <StatCard kind="overdue" label="Capital at risk" value={pct(p.atRiskPct)} hint="Share of capital out with overdue borrowers" />
        <StatCard kind="neutral" label="Active loans" value={p.active.length} hint={`${p.dueSoon.length} due within 7 days`} />
        <StatCard kind="neutral" label="Completed loans" value={p.completed.length} hint="Fully repaid" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <CashflowChart loans={loans} />
        <StatusChart portfolio={p} />
        <InterestModelChart portfolio={p} />

        <GlassCard className="lg:col-span-2">
          <h3 className="mb-3 font-bold">Borrowers who have not paid</h3>
          {overdueList.length === 0 ? (
            <p className="text-sm text-white/60">Nobody is overdue. Great work.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-white/60"><tr><th className="pb-2">Borrower</th><th>Overdue since</th><th>Days late</th><th className="text-right">Overdue amount</th></tr></thead>
                <tbody>
                  {overdueList.map((r) => (
                    <tr key={r.loan.id} onClick={() => onOpenLoan(r.loan.id)} className="cursor-pointer border-t border-white/10 hover:bg-white/5">
                      <td className="py-2 font-semibold">{r.loan.borrower}</td>
                      <td>{dateLabel(r.nextDue)}</td>
                      <td className="text-rose-300">{r.daysOverdue}</td>
                      <td className="text-right font-bold text-rose-300">{money(r.overdueAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      </section>
    </div>
  );
}
