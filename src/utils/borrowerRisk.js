import { analyseLoan, RISK_TIERS } from "./loanMath";
import { daysBetween, money } from "./format";

// For every instalment already due (or paid early), how many days late was it?
function instalmentLateness(loan, today) {
  const payments = [...loan.payments].sort((a, b) => new Date(a.date) - new Date(b.date));
  const { schedule } = analyseLoan(loan, today);

  return schedule
    .map((s) => {
      let running = 0;
      const settledBy = payments.find((p) => (running += p.amount) >= s.cumulativeDue - 0.5);
      if (settledBy) return { due: true, daysLate: Math.max(0, daysBetween(settledBy.date, s.dueDate)) };
      if (daysBetween(s.dueDate, today) <= 0) return { due: true, daysLate: daysBetween(today, s.dueDate) };
      return { due: false };
    })
    .filter((i) => i.due);
}

/*
  Looks up earlier loans with the same ID number.
  Returns null when the person has never borrowed before.
  The risk % is a simple points score (5% base, capped at 95%):
    + up to 35 for the share of instalments paid late
    + up to 20 for the longest delay (90 days or more is the maximum)
    + 25 if a loan is overdue right now
    + 15 / 25 if a loan is flagged flight risk / critical flight risk
*/
export function checkBorrower(loans, idNumber, today = new Date()) {
  const id = (idNumber || "").trim();
  if (!id) return null;

  const past = loans
    .filter((l) => l.idNumber === id)
    .map((loan) => ({ loan, ...analyseLoan(loan, today), lateness: instalmentLateness(loan, today) }));
  if (past.length === 0) return null;

  const warnings = [];
  past.forEach((a) => {
    if (a.status === "overdue") {
      warnings.push(`Loan ${a.loan.id} is overdue: ${money(a.overdueAmount)} unpaid, ${a.daysOverdue} days late.`);
    } else if (a.status !== "completed") {
      warnings.push(`Has an ongoing loan (${a.loan.id}) with ${money(a.balance)} still to pay.`);
    }
    if (a.riskTier) warnings.push(`Loan ${a.loan.id} is marked ${RISK_TIERS[a.riskTier].label.toLowerCase()}.`);
  });

  const instalments = past.flatMap((a) => a.lateness);
  const lateCount = instalments.filter((i) => i.daysLate > 0).length;
  const maxLate = Math.max(0, ...instalments.map((i) => i.daysLate));
  const lateRate = instalments.length ? lateCount / instalments.length : 0;
  const overdueNow = past.filter((a) => a.status === "overdue").length;
  const worstTier = past.some((a) => a.riskTier === "critical") ? 25 : past.some((a) => a.riskTier === "flight") ? 15 : 0;

  const riskPct = Math.min(95, Math.round(5 + lateRate * 35 + (Math.min(maxLate, 90) / 90) * 20 + (overdueNow ? 25 : 0) + worstTier));

  const reasons = [];
  if (lateCount > 0) reasons.push(`${lateCount} of ${instalments.length} instalments were paid late.`);
  if (maxLate > 0) reasons.push(`Longest delay: ${maxLate} days.`);
  if (overdueNow > 0) reasons.push("Has an overdue loan right now.");
  if (worstTier > 0) reasons.push("A loan has passed the flight-risk threshold.");

  const goodHistory = lateCount === 0 && overdueNow === 0;

  return {
    loansCount: past.length,
    completedCount: past.filter((a) => a.status === "completed").length,
    warnings,
    reasons,
    riskPct,
    level: riskPct < 25 ? "low" : riskPct < 50 ? "medium" : "high",
    goodHistory,
  };
}