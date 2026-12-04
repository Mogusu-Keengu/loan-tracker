import { analyseLoan, INTEREST_TYPES, RISK_TIERS } from "./loanMath";
import { dateLabel, daysBetween } from "./format";
import { isoWeek, weekRange } from "./week";

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

// Purple header row, frozen, with thousands separators on money columns
function styleSheet(ws, moneyKeys = []) {
  ws.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF4C1D95" } };
  });
  ws.views = [{ state: "frozen", ySplit: 1 }];
  moneyKeys.forEach((key) => (ws.getColumn(key).numFmt = "#,##0"));
}

function loanStatus(r) {
  if (r.status === "overdue") {
    const tier = r.riskTier ? ` (${RISK_TIERS[r.riskTier].label})` : "";
    return `Overdue ${r.daysOverdue} days${tier}`;
  }
  if (r.status === "due-soon") return `Due in ${r.daysToNext} days`;
  return "On track";
}

// One row per instalment, showing how much of it is paid and how much is left
function instalmentRows(r) {
  const today = new Date();
  return r.schedule.map((s) => {
    const paidToward = Math.min(r.instalment, Math.max(0, r.paid - r.instalment * (s.number - 1)));
    const left = Math.max(0, r.instalment - paidToward);
    const pastDue = daysBetween(s.dueDate, today) <= 0;

    let status = "Upcoming";
    if (left <= 0.5) status = "Paid";
    else if (pastDue) status = paidToward > 0 ? "Overdue (part-paid)" : "Overdue";
    else if (paidToward > 0) status = "Part-paid";

    return {
      loanId: r.loan.id,
      borrower: r.loan.borrower,
      number: s.number,
      dueDate: dateLabel(s.dueDate),
      amount: Math.round(r.instalment),
      paidToward: Math.round(paidToward),
      left: Math.round(left),
      status,
    };
  });
}

// Builds the Excel file for the given week from all active loans
export async function buildWeeklyReport(loans, weekStart) {
  const mod = await import("exceljs");
  const ExcelJS = mod.default ?? mod;

  const rows = loans
    .map((loan) => ({ loan, ...analyseLoan(loan) }))
    .filter((r) => r.status !== "completed")
    .sort((a, b) => new Date(a.loan.createdAt) - new Date(b.loan.createdAt));

  const { week, year } = isoWeek(weekStart);
  const sum = (key, list = rows) => list.reduce((s, r) => s + r[key], 0);
  const overdueRows = rows.filter((r) => r.status === "overdue");

  const stats = {
    activeLoans: rows.length,
    totalOwed: Math.round(sum("balance")),
    overdueAmount: Math.round(sum("overdueAmount", overdueRows)),
  };

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "LoanDesk";

  // Sheet 1: Summary
  const summary = workbook.addWorksheet("Summary");
  summary.columns = [{ header: "Item", key: "item", width: 34 }, { header: "Value", key: "value", width: 28 }];
  summary.addRows([
    { item: "Report", value: `Week ${week}, ${year} (${weekRange(weekStart)})` },
    { item: "Generated on", value: dateLabel(new Date()) },
    { item: "Active loans", value: stats.activeLoans },
    { item: "Total lent (active loans)", value: Math.round(rows.reduce((s, r) => s + r.loan.principal, 0)) },
    { item: "Total paid so far", value: Math.round(sum("paid")) },
    { item: "Total amount left to collect", value: stats.totalOwed },
    { item: "Overdue amount", value: stats.overdueAmount },
    { item: "Borrowers overdue", value: overdueRows.length },
    { item: "Flight risk", value: rows.filter((r) => r.riskTier === "flight").length },
    { item: "Critical flight risk", value: rows.filter((r) => r.riskTier === "critical").length },
  ]);
  styleSheet(summary);
  summary.getColumn("value").numFmt = "#,##0";
  summary.getColumn("value").alignment = { horizontal: "left" };

  // Sheet 2: one row per active borrower
  const loansSheet = workbook.addWorksheet("Active loans");
  loansSheet.columns = [
    { header: "Loan ID", key: "id", width: 11 },
    { header: "Borrower", key: "borrower", width: 24 },
    { header: "ID number", key: "idNumber", width: 14 },
    { header: "Phone", key: "phone", width: 16 },
    { header: "Interest model", key: "model", width: 22 },
    { header: "Loan amount", key: "principal", width: 14 },
    { header: "Interest", key: "interest", width: 12 },
    { header: "Legal fee", key: "legalFee", width: 12 },
    { header: "Total to repay", key: "total", width: 15 },
    { header: "Paid so far", key: "paid", width: 14 },
    { header: "Amount left", key: "left", width: 14 },
    { header: "Monthly instalment", key: "instalment", width: 18 },
    { header: "Next due date", key: "nextDue", width: 15 },
    { header: "Status", key: "status", width: 30 },
    { header: "Overdue amount", key: "overdue", width: 16 },
  ];
  rows.forEach((r) =>
    loansSheet.addRow({
      id: r.loan.id,
      borrower: r.loan.borrower,
      idNumber: r.loan.idNumber ?? "-",
      phone: r.loan.phone,
      model: `${INTEREST_TYPES[r.loan.interestType]} ${r.loan.rate}%`,
      principal: Math.round(r.loan.principal),
      interest: Math.round(r.interest),
      legalFee: Math.round(r.legalFee),
      total: Math.round(r.total),
      paid: Math.round(r.paid),
      left: Math.round(r.balance),
      instalment: Math.round(r.instalment),
      nextDue: r.nextDue ? dateLabel(r.nextDue) : "-",
      status: loanStatus(r),
      overdue: Math.round(r.overdueAmount),
    })
  );
  styleSheet(loansSheet, ["principal", "interest", "legalFee", "total", "paid", "left", "instalment", "overdue"]);

  // Sheet 3: every instalment of every active borrower
  const instalments = workbook.addWorksheet("Installments");
  instalments.columns = [
    { header: "Loan ID", key: "loanId", width: 11 },
    { header: "Borrower", key: "borrower", width: 24 },
    { header: "Instalment no.", key: "number", width: 15 },
    { header: "Due date", key: "dueDate", width: 15 },
    { header: "Instalment amount", key: "amount", width: 18 },
    { header: "Paid toward it", key: "paidToward", width: 16 },
    { header: "Amount left on it", key: "left", width: 18 },
    { header: "Status", key: "status", width: 20 },
  ];
  rows.forEach((r) => instalmentRows(r).forEach((row) => instalments.addRow(row)));
  styleSheet(instalments, ["amount", "paidToward", "left"]);

  const buffer = await workbook.xlsx.writeBuffer();

  return {
    blob: new Blob([buffer], { type: XLSX_MIME }),
    stats,
    week,
    year,
    fileName: `LoanDesk-Weekly-Report-Week-${week}-${year}.xlsx`,
  };
}