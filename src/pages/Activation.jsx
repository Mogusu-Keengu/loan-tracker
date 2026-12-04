import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import Field from "../components/Field";
import { useLoans } from "../context/LoanContext";
import { errorText } from "../utils/errorText";

export default function Activation() {
  const { authState, me, logout } = useLoans();
  const claim = useMutation(api.users.claim);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await claim({ code, name });
      if (!result.ok) setError(result.error);
      // On success the app switches to the dashboard by itself
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="glass w-full max-w-sm space-y-4 rounded-3xl p-8">
        {authState === "disabled" ? (
          <>
            <h1 className="text-2xl font-extrabold">Account disabled</h1>
            <p className="text-sm text-white/70">This account has been switched off. Please contact your admin.</p>
          </>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <h1 className="text-2xl font-extrabold">Activate your account</h1>
            <p className="text-sm text-white/70">
              Your account is created but has no access yet. Enter your full name and the invite code your admin gave you.
            </p>
            <Field label="Full name">
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </Field>
            <Field label="Invite code">
              <input className="input font-mono tracking-widest" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ABCD-EFGH" required />
            </Field>

            {me?.locked && <p className="text-sm text-rose-300">Too many wrong codes. Ask your admin to unlock your account.</p>}
            {error && <p className="text-sm text-rose-300" role="alert">{error}</p>}

            <button disabled={busy || me?.locked} className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 py-2.5 font-bold text-[#0a0e1f] disabled:opacity-50">
              {busy ? "Checking..." : "Activate"}
            </button>
          </form>
        )}

        <button onClick={logout} className="w-full text-sm text-rose-300 hover:underline">Sign out</button>
      </div>
    </div>
  );
}