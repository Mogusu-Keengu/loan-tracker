import { useState } from "react";
import { useMutation } from "convex/react";
import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
import { api } from "../../convex/_generated/api";
import Field from "../components/Field";
import GlassCard from "../components/GlassCard";
import { useLoans } from "../context/LoanContext";
import { errorText } from "../utils/errorText";
import { signInMessage } from "../utils/authErrors";

export default function Settings() {
  const { user } = useLoans();
  const changePassword = useMutation(api.auth.changePassword);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (next !== confirm) return setMessage({ ok: false, text: "The new passwords do not match." });
    if (next === current) return setMessage({ ok: false, text: "Choose a password different from your current one." });

    setBusy(true);
    try {
      const result = await changePassword({
        currentPassword: current,
        newPassword: next,
        signOutOtherSessions: true,
      });
      // if (result.status === "complete") {
      //   setMessage({ ok: true, text: "Password changed. Other devices have been signed out." });
      //   setCurrent(""); setNext(""); setConfirm("");
      // } else {
      //   setMessage({ ok: false, text: signInMessage(result.userError) });
      // }
      if (result.success) {
  setMessage({ ok: true, text: "Password changed. Other devices have been signed out." });
  setCurrent(""); 
  setNext(""); 
  setConfirm("");
} else {
  setMessage({ ok: false, text: signInMessage(result.userError) });
}
    } catch (err) {
      setMessage({ ok: false, text: errorText(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-lg space-y-5">
      <header>
        <h2 className="text-3xl font-extrabold">Settings</h2>
        <p className="text-white/60">Signed in as {user.name}.</p>
      </header>

      <GlassCard>
        <form onSubmit={submit} className="space-y-3">
          <h3 className="font-bold">Change my password</h3>
          <p className="text-xs text-white/60">
            Save your new password somewhere safe. If you forget it, another Super Admin has to help you get back in.
          </p>
          <Field label="Current password">
            <input className="input" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
          </Field>
          <Field label="New password">
            <input className="input" type="password" autoComplete="new-password" minLength={DEFAULT_MIN_PASSWORD_LENGTH} value={next} onChange={(e) => setNext(e.target.value)} required />
          </Field>
          <Field label="Repeat new password">
            <input className="input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </Field>
          {message && <p className={`text-sm ${message.ok ? "text-emerald-300" : "text-rose-300"}`} role="status">{message.text}</p>}
          <button disabled={busy} className="rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2.5 font-bold disabled:opacity-50">
            {busy ? "Saving..." : "Change password"}
          </button>
        </form>
      </GlassCard>
    </div>
  );
}