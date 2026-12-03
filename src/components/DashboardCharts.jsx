import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import GlassCard from "./GlassCard";
import { CHART_COLORS } from "../utils/colors";
import { money } from "../utils/format";

const TOOLTIP = {
  contentStyle: { background: "#12162e", border: "1px solid rgba(255,255,255,.15)", borderRadius: 12 },
  formatter: (v) => money(v),
};

// Last 6 months: money lent out vs money collected
export function CashflowChart({ loans }) {
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - (5 - i));
    return {
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleString("en-GB", { month: "short" }),
      lent: 0,
      collected: 0,
    };
  });

  const find = (date) => {
    const d = new Date(date);
    return months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`);
  };

  loans.forEach((l) => {
    const m = find(l.startDate);
    if (m) m.lent += l.principal;
    l.payments.forEach((p) => {
      const pm = find(p.date);
      if (pm) pm.collected += p.amount;
    });
  });

  return (
    <GlassCard className="lg:col-span-2">
      <h3 className="mb-3 font-bold">Money lent vs collected</h3>
      <div className="h-64">
        <ResponsiveContainer>
          <BarChart data={months}>
            <CartesianGrid stroke="rgba(255,255,255,.08)" vertical={false} />
            <XAxis dataKey="label" stroke="#9aa0c3" />
            <YAxis stroke="#9aa0c3" tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip {...TOOLTIP} />
            <Legend />
            <Bar dataKey="lent" name="Lent out" fill={CHART_COLORS.lent} radius={[6, 6, 0, 0]} />
            <Bar dataKey="collected" name="Collected" fill={CHART_COLORS.collected} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}

// How many loans are in each state
export function StatusChart({ portfolio }) {
  // const data = [
  //   { name: "Overdue", value: portfolio.overdue.length, color: CHART_COLORS.overdue },
  //   { name: "Due within 7 days", value: portfolio.dueSoon.length, color: CHART_COLORS.pending },
  //   {
  //     name: "On track",
  //     value: portfolio.active.length - portfolio.overdue.length - portfolio.dueSoon.length,
  //     color: CHART_COLORS.lent,
  //   },
  //   { name: "Completed", value: portfolio.completed.length, color: CHART_COLORS.interest },
  // ].filter((d) => d.value > 0);

    const data = [
    { name: "Overdue", value: portfolio.overdue.length - portfolio.flightRisk.length - portfolio.criticalRisk.length, color: CHART_COLORS.overdue },
    { name: "Flight risk", value: portfolio.flightRisk.length, color: CHART_COLORS.flight },
    { name: "Critical flight risk", value: portfolio.criticalRisk.length, color: CHART_COLORS.critical },
    { name: "Due within 7 days", value: portfolio.dueSoon.length, color: CHART_COLORS.pending },
    {
      name: "On track",
      value: portfolio.active.length - portfolio.overdue.length - portfolio.dueSoon.length,
      color: CHART_COLORS.lent,
    },
    { name: "Completed", value: portfolio.completed.length, color: CHART_COLORS.interest },
  ].filter((d) => d.value > 0);

  return (
    <GlassCard>
      <h3 className="mb-3 font-bold">Loan status</h3>
      <div className="h-64">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip contentStyle={TOOLTIP.contentStyle} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}

// Collected money split into capital returned and interest earned, per interest model
export function InterestModelChart({ portfolio }) {
  const group = (type) => portfolio.rows.filter((r) => r.loan.interestType === type);

  const data = ["monthly", "flat"].map((type) => ({
    name: type === "monthly" ? "Monthly interest" : "One-time fee",
    capital: group(type).reduce((s, r) => s + r.capitalRecovered, 0),
    interest: group(type).reduce((s, r) => s + r.interestEarned, 0),
  }));

  return (
    <GlassCard>
      <h3 className="mb-3 font-bold">Capital vs interest collected</h3>
      <div className="h-56">
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid stroke="rgba(255,255,255,.08)" vertical={false} />
            <XAxis dataKey="name" stroke="#9aa0c3" />
            <YAxis stroke="#9aa0c3" tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip {...TOOLTIP} />
            <Legend />
            <Bar dataKey="capital" name="Capital back" stackId="a" fill={CHART_COLORS.capital} />
            <Bar dataKey="interest" name="Interest earned" stackId="a" fill={CHART_COLORS.interest} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}