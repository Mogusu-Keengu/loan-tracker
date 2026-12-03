import { useState } from "react";
import Field from "./Field";
import { useLoans } from "../context/LoanContext";
import { money } from "../utils/format";

const METHODS = ["M-Pesa", "Cash", "Bank transfer"];

export default function RepaymentForm({ loanId, balance, instalment }) {
  const { addPayment } = useLoans();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("M-Pesa");
  const [reference, setReference] = useState("");
  const [message, setMessage] = useState(null);

  // const submit = (e) => {
  //   e.preventDefault();
  //   const res = addPayment(loanId, { amount: Number(amount), method, reference });
  //   if (res.ok) {
  //     setMessage({ ok: true, text: `Saved. Remaining balance: ${money(res.balanceAfter)}` });
  //     setAmount(""); setReference("");
  //   } else setMessage({ ok: false, text: res.error });
  // };
    const submit = async (e) => {
    e.preventDefault();
    const res = await addPayment(loanId, { amount: Number(amount), method, reference });
    if (res.ok) {
      setMessage({ ok: true, text: `Saved. Remaining balance: ${money(res.balanceAfter)}` });
      setAmount("");
      setReference("");
    } else {
      setMessage({ ok: false, text: res.error });
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl bg-white/5 p-4">
      <h3 className="font-bold">Record repayment</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Amount (KES)"><input type="number" className="input" value={amount} placeholder={Math.round(instalment)} onChange={(e) => setAmount(e.target.value)} /></Field>
        <Field label="Paid via">
          <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select>
        </Field>
        <Field label={method === "Cash" ? "Receipt no. (optional)" : "Transaction ref."}><input className="input" value={reference} onChange={(e) => setReference(e.target.value)} /></Field>
      </div>
      <div className="flex items-center gap-3">
        <button disabled={balance <= 0.5} className="rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2 font-bold text-[#0a0e1f] disabled:opacity-40">Save repayment</button>
        <button type="button" onClick={() => setAmount(Math.round(balance))} className="text-sm text-cyan-300 hover:underline">Pay full balance</button>
      </div>
      {message && <p className={`text-sm ${message.ok ? "text-emerald-300" : "text-rose-300"}`} role="status">{message.text}</p>}
    </form>
  );
}
