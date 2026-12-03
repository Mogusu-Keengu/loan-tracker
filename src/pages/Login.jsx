import { useState } from "react";
import Field from "../components/Field";
import { useLoans } from "../context/LoanContext";

export default function Login() {
  const { login } = useLoans();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const res = login(email, password);
    if (!res.ok) setError(res.error);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="glass w-full max-w-sm space-y-4 rounded-3xl p-8">
        <h1 className="text-3xl font-extrabold"><span className="bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">LoanDesk</span></h1>
        <p className="text-sm text-white/60">Sign in to manage loans and repayments.</p>
        <Field label="Email"><input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Password"><input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        {error && <p className="text-sm text-rose-300" role="alert">{error}</p>}
        <button className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 py-2.5 font-bold hover:brightness-110">Sign in</button>
        <p className="rounded-lg bg-white/5 p-2 text-xs text-white/60">Demo login: admin@loandesk.co.ke / Admin@123</p>
      </form>
    </div>
  );
}
