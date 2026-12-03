// Server-side loan maths. Keep this in step with src/utils/loanMath.js.

type LoanTerms = {
  principal: number;
  rate: number;
  legalFeePct: number;
  termMonths: number;
  interestType: "monthly" | "flat";
};

export function calcInterest(l: LoanTerms) {
  const months = l.interestType === "monthly" ? l.termMonths : 1;
  return (l.principal * l.rate * months) / 100;
}

export function calcLegalFee(l: LoanTerms) {
  return (l.principal * l.legalFeePct) / 100;
}

// Principal + interest + legal fee
export function totalToRepay(l: LoanTerms) {
  return l.principal + calcInterest(l) + calcLegalFee(l);
}