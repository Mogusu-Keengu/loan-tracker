// import { addMonths, daysBetween } from "./format";

// /*
//   Interest models
//   - "monthly": interest = principal x rate% x number of months
//   - "flat":    interest = principal x rate% once, regardless of term
//   The total is split evenly into monthly instalments.
//   The first instalment is due on loan.firstDueDate, and every later one
//   falls on the same day of each following month.
// */

// export const INTEREST_TYPES = {
//   monthly: "Monthly interest",
//   flat: "One-time interest fee",
// };

// export function calcInterest({ principal, rate, termMonths, interestType }) {
//   const months = interestType === "monthly" ? termMonths : 1;
//   return (principal * rate * months) / 100;
// }

// export function buildSchedule(loan) {
//   const interest = calcInterest(loan);
//   const total = loan.principal + interest;
//   const instalment = total / loan.termMonths;
//   const firstDue = loan.firstDueDate || loan.startDate;

//   return Array.from({ length: loan.termMonths }, (_, i) => ({
//     number: i + 1,
//     dueDate: addMonths(firstDue, i),
//     cumulativeDue: instalment * (i + 1),
//   }));
// }

// // Everything the UI needs to know about one loan, computed from its payments.
// export function analyseLoan(loan, today = new Date()) {
//   const interest = calcInterest(loan);
//   const total = loan.principal + interest;
//   const instalment = total / loan.termMonths;
//   const paid = loan.payments.reduce((sum, p) => sum + p.amount, 0);
//   const balance = Math.max(0, total - paid);
//   const schedule = buildSchedule(loan);

//   const dueSoFar = schedule.filter((s) => daysBetween(s.dueDate, today) <= 0);
//   const expectedByNow = dueSoFar.length ? dueSoFar[dueSoFar.length - 1].cumulativeDue : 0;
//   const overdueAmount = Math.max(0, expectedByNow - paid);

//   const nextUnpaid = schedule.find((s) => s.cumulativeDue - paid > 0.5);
//   const completed = balance <= 0.5;

//   let status = "upcoming";
//   let daysOverdue = 0;
//   let daysToNext = null;

//   if (completed) status = "completed";
//   else if (overdueAmount > 0.5) {
//     status = "overdue";
//     daysOverdue = Math.max(1, daysBetween(today, nextUnpaid.dueDate));
//   } else if (nextUnpaid) {
//     daysToNext = daysBetween(nextUnpaid.dueDate, today);
//     if (daysToNext <= 7) status = "due-soon";
//   }

//   // Paid money is split between interest and capital in proportion.
//   const interestShare = total ? interest / total : 0;
//   const interestEarned = paid * interestShare;
//   const capitalRecovered = paid - interestEarned;

//   return {
//     interest, total, instalment, paid, balance, schedule,
//     overdueAmount, status, daysOverdue, daysToNext,
//     nextDue: nextUnpaid?.dueDate ?? null,
//     interestEarned, capitalRecovered,
//     capitalOutstanding: Math.max(0, loan.principal - capitalRecovered),
//     progress: total ? Math.min(100, (paid / total) * 100) : 0,
//   };
// }

// // Portfolio-wide numbers for the dashboard.
// export function analysePortfolio(loans, today = new Date()) {
//   const rows = loans.map((loan) => ({ loan, ...analyseLoan(loan, today) }));
//   const sum = (key, list = rows) => list.reduce((s, r) => s + r[key], 0);
//   const overdue = rows.filter((r) => r.status === "overdue");

//   const disbursed = rows.reduce((s, r) => s + r.loan.principal, 0);
//   const capitalOut = sum("capitalOutstanding");
//   const interestEarned = sum("interestEarned");
//   const expectedTotal = sum("total");

//   return {
//     rows, overdue,
//     active: rows.filter((r) => r.status !== "completed"),
//     completed: rows.filter((r) => r.status === "completed"),
//     dueSoon: rows.filter((r) => r.status === "due-soon"),
//     disbursed, capitalOut, interestEarned, expectedTotal,
//     expectedInterest: sum("interest"),
//     collected: sum("paid"),
//     outstanding: sum("balance"),
//     overdueBalance: sum("overdueAmount", overdue),
//     collectionRate: expectedTotal ? (sum("paid") / expectedTotal) * 100 : 0,
//     yieldPct: disbursed ? (interestEarned / disbursed) * 100 : 0,
//     expectedYieldPct: disbursed ? (sum("interest") / disbursed) * 100 : 0,
//     avgLoan: rows.length ? disbursed / rows.length : 0,
//     atRiskPct: capitalOut ? (sum("capitalOutstanding", overdue) / capitalOut) * 100 : 0,
//   };
// }


import { addMonths, daysBetween } from "./format";

/*
  Interest models
  - "monthly": interest = principal x rate% x number of months
  - "flat":    interest = principal x rate% once, regardless of term
  Legal fee = principal x legalFeePct%, added once.
  Total to repay = principal + interest + legal fee, split evenly into monthly
  instalments. The first instalment is due on loan.firstDueDate and every
  later one falls on the same day of each following month.
*/

export const INTEREST_TYPES = {
  monthly: "Monthly interest",
  flat: "One-time interest fee",
};

// Days overdue (counted from the first missed instalment) before a loan is flagged
export const FLIGHT_RISK_DAYS = 90;
export const CRITICAL_RISK_DAYS = 180;

export const RISK_TIERS = {
  flight: { label: "Flight risk" },
  critical: { label: "Critical flight risk" },
};

export function calcInterest({ principal, rate, termMonths, interestType }) {
  const months = interestType === "monthly" ? termMonths : 1;
  return (principal * rate * months) / 100;
}

export function calcLegalFee({ principal, legalFeePct }) {
  return (principal * (Number(legalFeePct) || 0)) / 100;
}

export function buildSchedule(loan) {
  const interest = calcInterest(loan);
  const legalFee = calcLegalFee(loan);
  const total = loan.principal + interest + legalFee;
  const instalment = total / loan.termMonths;
  const firstDue = loan.firstDueDate || loan.startDate;

  return Array.from({ length: loan.termMonths }, (_, i) => ({
    number: i + 1,
    dueDate: addMonths(firstDue, i),
    cumulativeDue: instalment * (i + 1),
  }));
}

// Everything the UI needs to know about one loan, computed from its payments.
export function analyseLoan(loan, today = new Date()) {
  const interest = calcInterest(loan);
  const legalFee = calcLegalFee(loan);
  const total = loan.principal + interest + legalFee;
  const instalment = total / loan.termMonths;
  const paid = loan.payments.reduce((sum, p) => sum + p.amount, 0);
  const balance = Math.max(0, total - paid);
  const schedule = buildSchedule(loan);

  const dueSoFar = schedule.filter((s) => daysBetween(s.dueDate, today) <= 0);
  const expectedByNow = dueSoFar.length ? dueSoFar[dueSoFar.length - 1].cumulativeDue : 0;
  const overdueAmount = Math.max(0, expectedByNow - paid);

  const nextUnpaid = schedule.find((s) => s.cumulativeDue - paid > 0.5);
  const completed = balance <= 0.5;

  let status = "upcoming";
  let daysOverdue = 0;
  let daysToNext = null;
  let riskTier = null;

  if (completed) status = "completed";
  else if (overdueAmount > 0.5) {
    status = "overdue";
    daysOverdue = Math.max(1, daysBetween(today, nextUnpaid.dueDate));
    if (daysOverdue >= CRITICAL_RISK_DAYS) riskTier = "critical";
    else if (daysOverdue >= FLIGHT_RISK_DAYS) riskTier = "flight";
  } else if (nextUnpaid) {
    daysToNext = daysBetween(nextUnpaid.dueDate, today);
    if (daysToNext <= 7) status = "due-soon";
  }

  // Every payment is split between capital, interest and legal fee in proportion.
  const share = (part) => (total ? part / total : 0);
  const capitalRecovered = paid * share(loan.principal);
  const interestEarned = paid * share(interest);
  const legalFeeEarned = paid * share(legalFee);

  return {
    interest, legalFee, total, instalment, paid, balance, schedule,
    overdueAmount, status, daysOverdue, daysToNext, riskTier,
    nextDue: nextUnpaid?.dueDate ?? null,
    capitalRecovered, interestEarned, legalFeeEarned,
    capitalOutstanding: Math.max(0, loan.principal - capitalRecovered),
    progress: total ? Math.min(100, (paid / total) * 100) : 0,
  };
}

// Portfolio-wide numbers for the dashboard.
export function analysePortfolio(loans, today = new Date()) {
  const rows = loans.map((loan) => ({ loan, ...analyseLoan(loan, today) }));
  const sum = (key, list = rows) => list.reduce((s, r) => s + r[key], 0);
  const overdue = rows.filter((r) => r.status === "overdue");
  const flightRisk = rows.filter((r) => r.riskTier === "flight");
  const criticalRisk = rows.filter((r) => r.riskTier === "critical");

  const disbursed = rows.reduce((s, r) => s + r.loan.principal, 0);
  const capitalOut = sum("capitalOutstanding");
  const interestEarned = sum("interestEarned");
  const expectedTotal = sum("total");

  return {
    rows, overdue, flightRisk, criticalRisk,
    active: rows.filter((r) => r.status !== "completed"),
    completed: rows.filter((r) => r.status === "completed"),
    dueSoon: rows.filter((r) => r.status === "due-soon"),
    disbursed, capitalOut, interestEarned, expectedTotal,
    expectedInterest: sum("interest"),
    legalFeesEarned: sum("legalFeeEarned"),
    expectedLegalFees: sum("legalFee"),
    flightRiskBalance: sum("balance", flightRisk),
    criticalRiskBalance: sum("balance", criticalRisk),
    flightRiskCapital: sum("capitalOutstanding", flightRisk),
    criticalRiskCapital: sum("capitalOutstanding", criticalRisk),
    collected: sum("paid"),
    outstanding: sum("balance"),
    overdueBalance: sum("overdueAmount", overdue),
    collectionRate: expectedTotal ? (sum("paid") / expectedTotal) * 100 : 0,
    yieldPct: disbursed ? (interestEarned / disbursed) * 100 : 0,
    expectedYieldPct: disbursed ? (sum("interest") / disbursed) * 100 : 0,
    avgLoan: rows.length ? disbursed / rows.length : 0,
    atRiskPct: capitalOut ? (sum("capitalOutstanding", overdue) / capitalOut) * 100 : 0,
  };
}