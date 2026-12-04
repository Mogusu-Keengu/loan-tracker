// import { useState } from "react";
// import Field from "../components/Field";
// import { useLoans } from "../context/LoanContext";

// export default function Login() {
//   const { login } = useLoans();
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");

//   const submit = (e) => {
//     e.preventDefault();
//     const res = login(email, password);
//     if (!res.ok) setError(res.error);
//   };

//   return (
//     <div className="flex min-h-screen items-center justify-center p-4">
//       <form onSubmit={submit} className="glass w-full max-w-sm space-y-4 rounded-3xl p-8">
//         <h1 className="text-3xl font-extrabold"><span className="bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">LoanDesk</span></h1>
//         <p className="text-sm text-white/60">Sign in to manage loans and repayments.</p>
//         <Field label="Email"><input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
//         <Field label="Password"><input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
//         {error && <p className="text-sm text-rose-300" role="alert">{error}</p>}
//         <button className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 py-2.5 font-bold hover:brightness-110">Sign in</button>
//         <p className="rounded-lg bg-white/5 p-2 text-xs text-white/60">Demo login: admin@loandesk.co.ke / Admin@123</p>
//       </form>
//     </div>
//   );
// }


import { useState } from "react";
import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from "@convex-dev/auth/methods/username-password/react";
import Field from "../components/Field";
import { api } from "../../convex/_generated/api";
import { signInMessage, signUpMessage } from "../utils/authErrors";

export default function Login() {
  const { signIn, pending: signingIn } = useSignInWithUsernamePassword(api.auth);
  const { signUp, pending: signingUp } = useSignUpWithUsernamePassword(api.auth);

  const [mode, setMode] = useState("signIn"); // signIn | signUp
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const isSignUp = mode === "signUp";
  const pending = signingIn || signingUp;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const result = isSignUp
      ? await signUp({ username: username.trim(), password })
      : await signIn({ username: username.trim(), password });

    if (result.status === "complete") return; // the app moves on by itself
    setError(isSignUp ? signUpMessage(result.userError) : signInMessage(result.userError));
  };

  const switchMode = () => {
    setMode(isSignUp ? "signIn" : "signUp");
    setError("");
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="glass w-full max-w-sm space-y-4 rounded-3xl p-8">
        <h1 className="text-3xl font-extrabold">
          <span className="bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">LoanDesk</span>
        </h1>
        <p className="text-sm text-white/60">
          {isSignUp ? "Create your account. You will need the invite code from your admin." : "Sign in to manage loans and repayments."}
        </p>

        <Field label="Username">
          <input className="input" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
        </Field>
        <Field label="Password">
          <input
            className="input"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            minLength={isSignUp ? DEFAULT_MIN_PASSWORD_LENGTH : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>

        {error && <p className="text-sm text-rose-300" role="alert">{error}</p>}

        <button disabled={pending} className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 py-2.5 font-bold hover:brightness-110 disabled:opacity-50">
          {pending ? "Please wait..." : isSignUp ? "Create account" : "Sign in"}
        </button>

        <button type="button" onClick={switchMode} className="w-full text-sm text-cyan-300 hover:underline">
          {isSignUp ? "I already have an account" : "First time here? Set up my account"}
        </button>
      </form>
    </div>
  );
}