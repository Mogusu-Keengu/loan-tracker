// // import { createContext, useContext, useMemo, useState } from "react";
// // import { useMutation, useQuery } from "convex/react";
// // import { ConvexError } from "convex/values";
// // import { api } from "../../convex/_generated/api";

// // const LoanContext = createContext(null);
// // export const useLoans = () => useContext(LoanContext);

// // // Prototype-only credentials. A real build must verify these on the server.
// // const DEMO_USER = { email: "admin@loandesk.co.ke", password: "Admin@123", name: "Admin", role: "Owner" };
// // const MAX_ATTEMPTS = 5;

// // // A fixed empty list, so screens don't re-render while data is loading
// // const NO_DATA = [];

// // // Shows the server's message when it sent one, otherwise a generic one
// // const errorText = (err) =>
// //   err instanceof ConvexError ? String(err.data) : "Something went wrong. Please try again.";

// // export function LoanProvider({ children }) {
// //   const loansData = useQuery(api.loans.list);
// //   const auditData = useQuery(api.audit.list);
// //   const createLoan = useMutation(api.loans.create);
// //   const recordPayment = useMutation(api.loans.addPayment);

// //   const [user, setUser] = useState(null);
// //   const [attempts, setAttempts] = useState(0);

// //   const loans = loansData ?? NO_DATA;
// //   const audit = auditData ?? NO_DATA;
// //   const loading = loansData === undefined || auditData === undefined;

// //   const login = (email, password) => {
// //     if (attempts >= MAX_ATTEMPTS) return { ok: false, error: "Too many attempts. Account locked for this demo session." };
// //     if (email.trim().toLowerCase() === DEMO_USER.email && password === DEMO_USER.password) {
// //       setUser({ name: DEMO_USER.name, role: DEMO_USER.role });
// //       setAttempts(0);
// //       return { ok: true };
// //     }
// //     setAttempts((n) => n + 1);
// //     return { ok: false, error: `Wrong email or password. ${MAX_ATTEMPTS - attempts - 1} attempts left.` };
// //   };

// //   const logout = () => setUser(null);

// //   const addLoan = async (data) => {
// //     try {
// //       const id = await createLoan(data);
// //       return { ok: true, id };
// //     } catch (err) {
// //       return { ok: false, error: errorText(err) };
// //     }
// //   };

// //   const addPayment = async (loanId, { amount, method, reference }) => {
// //     try {
// //       const { balanceAfter } = await recordPayment({ loanId, amount, method, reference });
// //       return { ok: true, balanceAfter };
// //     } catch (err) {
// //       return { ok: false, error: errorText(err) };
// //     }
// //   };

// //   const value = useMemo(
// //     () => ({ loans, audit, user, loading, login, logout, addLoan, addPayment }),
// //     [loans, audit, user, loading, attempts]
// //   );

// //   return <LoanContext.Provider value={value}>{children}</LoanContext.Provider>;
// // }


// import { createContext, useContext, useMemo } from "react";
// import { useConvexAuth, useMutation, useQuery } from "convex/react";
// import { useAuthActions } from "@convex-dev/auth/react";
// import { api } from "../../convex/_generated/api";
// import { errorText } from "../utils/errorText";

// const LoanContext = createContext(null);
// export const useLoans = () => useContext(LoanContext);

// // A fixed empty list, so screens don't re-render while data is loading
// const NO_DATA = [];

// export function LoanProvider({ children }) {
//   const { isLoading, isAuthenticated } = useConvexAuth();
//   const { signOut } = useAuthActions();

//   // Who is signed in, and are they activated yet?
//   const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
//   const isActive = me?.status === "active";
//   const isAdmin = isActive && me.role === "admin";

//   // Business data is only requested for active accounts (audit log: admins only)
//   const loansData = useQuery(api.loans.list, isActive ? {} : "skip");
//   const auditData = useQuery(api.audit.list, isAdmin ? {} : "skip");

//   const createLoan = useMutation(api.loans.create);
//   const recordPayment = useMutation(api.loans.addPayment);

//   // loading | signedOut | pending | disabled | active
//   let authState = "active";
//   if (isLoading || (isAuthenticated && me === undefined)) authState = "loading";
//   else if (!isAuthenticated || me === null) authState = "signedOut";
//   else if (me.status !== "active") authState = me.status;

//   const loans = loansData ?? NO_DATA;
//   const audit = auditData ?? NO_DATA;
//   const loading = isActive && loansData === undefined;
//   const user = isActive ? { id: me.id, name: me.name, role: me.role } : null;

//   const addLoan = async (data) => {
//     try {
//       const id = await createLoan(data);
//       return { ok: true, id };
//     } catch (err) {
//       return { ok: false, error: errorText(err) };
//     }
//   };

//   const addPayment = async (loanId, { amount, method, reference }) => {
//     try {
//       const { balanceAfter } = await recordPayment({ loanId, amount, method, reference });
//       return { ok: true, balanceAfter };
//     } catch (err) {
//       return { ok: false, error: errorText(err) };
//     }
//   };

//   const value = useMemo(
//     () => ({ loans, audit, user, me, authState, loading, isAdmin, logout: signOut, addLoan, addPayment }),
//     [loans, audit, me, authState, loading, isAdmin]
//   );

//   return <LoanContext.Provider value={value}>{children}</LoanContext.Provider>;
// }

import { createContext, useContext, useMemo } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../convex/_generated/api";
import { errorText } from "../utils/errorText";

const LoanContext = createContext(null);
export const useLoans = () => useContext(LoanContext);

// A fixed empty list, so screens don't re-render while data is loading
const NO_DATA = [];

export function LoanProvider({ children }) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();

  // Who is signed in, and are they activated yet?
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const isActive = me?.status === "active";

  // Super Admin changes data. Manager sees everything but cannot change anything.
  // This only controls buttons; the server enforces it on every change.
  const isSuperAdmin = isActive && me.role === "superadmin";
  const canEdit = isSuperAdmin;

  // Both roles see all business data
  const loansData = useQuery(api.loans.list, isActive ? {} : "skip");
  const auditData = useQuery(api.audit.list, isActive ? {} : "skip");

  const createLoan = useMutation(api.loans.create);
  const recordPayment = useMutation(api.loans.addPayment);

  // loading | signedOut | pending | disabled | active
  let authState = "active";
  if (isLoading || (isAuthenticated && me === undefined)) authState = "loading";
  else if (!isAuthenticated || me === null) authState = "signedOut";
  else if (me.status !== "active") authState = me.status;

  const loans = loansData ?? NO_DATA;
  const audit = auditData ?? NO_DATA;
  const loading = isActive && (loansData === undefined || auditData === undefined);
  const user = isActive ? { id: me.id, name: me.name, role: me.role } : null;

  const addLoan = async (data) => {
    try {
      const id = await createLoan(data);
      return { ok: true, id };
    } catch (err) {
      return { ok: false, error: errorText(err) };
    }
  };

  const addPayment = async (loanId, { amount, method, reference }) => {
    try {
      const { balanceAfter } = await recordPayment({ loanId, amount, method, reference });
      return { ok: true, balanceAfter };
    } catch (err) {
      return { ok: false, error: errorText(err) };
    }
  };

  const value = useMemo(
    () => ({ loans, audit, user, me, authState, loading, isSuperAdmin, canEdit, logout: signOut, addLoan, addPayment }),
    [loans, audit, me, authState, loading, isSuperAdmin, canEdit]
  );

  return <LoanContext.Provider value={value}>{children}</LoanContext.Provider>;
}