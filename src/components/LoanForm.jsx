


import { useMemo, useState } from "react";
import Field from "./Field";
import BorrowerCaution from "./BorrowerCaution";
import { useLoans } from "../context/LoanContext";
import { INTEREST_TYPES, calcInterest, calcLegalFee } from "../utils/loanMath";
import { checkBorrower } from "../utils/borrowerRisk";
import { addMonths, money, toISO } from "../utils/format";

const today = toISO(new Date());

const EMPTY = {
  borrower: "",
  idNumber: "",
  phone: "",
  principal: "",
  startDate: today,
  firstDueDate: toISO(addMonths(new Date(), 1)),
  interestType: "monthly",
  rate: 10,
  legalFeePct: 2,
  termMonths: 3,
};

export default function LoanForm({ onDone }) {
  const { loans, addLoan } = useLoans();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const num = (key) => Number(form[key]) || 0;

  // Checks earlier loans for the same ID number as the user types
  const borrowerCheck = useMemo(() => checkBorrower(loans, form.idNumber), [loans, form.idNumber]);

  const preview = {
    principal: num("principal"),
    rate: num("rate"),
    legalFeePct: num("legalFeePct"),
    termMonths: num("termMonths") || 1,
    interestType: form.interestType,
  };
  const interest = calcInterest(preview);
  const legalFee = calcLegalFee(preview);
  const total = preview.principal + interest + legalFee;

  const validate = () => {
    const e = {};
    if (form.borrower.trim().length < 2) e.borrower = "Enter the borrower's full name.";
    if (!/^\d{6,10}$/.test(form.idNumber.trim())) e.idNumber = "Enter a valid ID number (6 to 10 digits).";
    if (!/^[0-9 +]{9,15}$/.test(form.phone.trim())) e.phone = "Enter a valid phone number.";
    if (num("principal") <= 0) e.principal = "Amount must be greater than zero.";
    if (num("rate") <= 0 || num("rate") > 100) e.rate = "Rate must be between 0 and 100.";
    if (num("legalFeePct") < 0 || num("legalFeePct") > 100) e.legalFeePct = "Legal fee must be between 0 and 100.";
    if (num("termMonths") < 1 || num("termMonths") > 60) e.termMonths = "Term must be 1 to 60 months.";
    if (!form.firstDueDate) e.firstDueDate = "Choose the first instalment date.";
    else if (form.firstDueDate < form.startDate) e.firstDueDate = "First instalment cannot be before the start date.";
    return e;
  };

  // const submit = (e) => {
  //   e.preventDefault();
  //   const found = validate();
  //   setErrors(found);
  //   if (Object.keys(found).length) return;
  //   addLoan({
  //     ...form,
  //     borrower: form.borrower.trim(),
  //     idNumber: form.idNumber.trim(),
  //     principal: num("principal"),
  //     rate: num("rate"),
  //     legalFeePct: num("legalFeePct"),
  //     termMonths: num("termMonths"),
  //   });
  //   onDone();
  // };
  const submit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    const res = await addLoan({
      ...form,
      borrower: form.borrower.trim(),
      idNumber: form.idNumber.trim(),
      principal: num("principal"),
      rate: num("rate"),
      legalFeePct: num("legalFeePct"),
      termMonths: num("termMonths"),
    });

    if (!res.ok) {
      setErrors({ form: res.error });
      return;
    }
    onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <BorrowerCaution check={borrowerCheck} />

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Borrower name" error={errors.borrower}><input className="input" value={form.borrower} onChange={set("borrower")} /></Field>
        <Field label="ID number" error={errors.idNumber}><input className="input" inputMode="numeric" value={form.idNumber} onChange={set("idNumber")} /></Field>
        <Field label="Phone" error={errors.phone}><input className="input" value={form.phone} onChange={set("phone")} /></Field>
        <Field label="Loan amount (KES)" error={errors.principal}><input type="number" className="input" value={form.principal} onChange={set("principal")} /></Field>
        <Field label="Start date"><input type="date" className="input" value={form.startDate} onChange={set("startDate")} /></Field>
        <Field label="First instalment date" error={errors.firstDueDate}><input type="date" className="input" value={form.firstDueDate} onChange={set("firstDueDate")} /></Field>
        <Field label="Repayment term (months)" error={errors.termMonths}><input type="number" className="input" value={form.termMonths} onChange={set("termMonths")} /></Field>
        <Field label="Interest model">
          <select className="input" value={form.interestType} onChange={set("interestType")}>
            {Object.entries(INTEREST_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label={form.interestType === "monthly" ? "Interest per month (%)" : "Interest fee (%)"} error={errors.rate}>
          <input type="number" className="input" value={form.rate} onChange={set("rate")} />
        </Field>
        <Field label="Legal fee (%)" error={errors.legalFeePct}><input type="number" className="input" value={form.legalFeePct} onChange={set("legalFeePct")} /></Field>
      </div>

      <p className="text-xs text-white/60">Every later instalment falls on the same day of each month as the first.</p>

      <div className="space-y-0.5 rounded-xl bg-white/5 p-3 text-sm">
        <p>Interest: <b className="text-emerald-300">{money(interest)}</b></p>
        <p>Legal fee: <b className="text-yellow-300">{money(legalFee)}</b></p>
        <p>Total to repay: <b>{money(total)}</b></p>
        <p>Monthly instalment: <b className="text-orange-300">{money(total / preview.termMonths)}</b></p>
      </div>


      {errors.form && <p className="text-sm text-rose-300" role="alert">{errors.form}</p>}
      <button className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 py-2.5 font-bold text-[#0a0e1f] hover:brightness-110">Save loan</button>
    </form>
  );
}