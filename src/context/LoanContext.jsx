import { createContext, useContext, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "../../convex/_generated/api";

const LoanContext = createContext(null);
export const useLoans = () => useContext(LoanContext);

// Prototype-only credentials. A real build must verify these on the server.
const DEMO_USER = { email: "admin@loandesk.co.ke", password: "Admin@123", name: "Admin", role: "Owner" };
const MAX_ATTEMPTS = 5;

// A fixed empty list, so screens don't re-render while data is loading
const NO_DATA = [];

// Shows the server's message when it sent one, otherwise a generic one
const errorText = (err) =>
  err instanceof ConvexError ? String(err.data) : "Something went wrong. Please try again.";

export function LoanProvider({ children }) {
  const loansData = useQuery(api.loans.list);
  const auditData = useQuery(api.audit.list);
  const createLoan = useMutation(api.loans.create);
  const recordPayment = useMutation(api.loans.addPayment);

  const [user, setUser] = useState(null);
  const [attempts, setAttempts] = useState(0);

  const loans = loansData ?? NO_DATA;
  const audit = auditData ?? NO_DATA;
  const loading = loansData === undefined || auditData === undefined;

  const login = (email, password) => {
    if (attempts >= MAX_ATTEMPTS) return { ok: false, error: "Too many attempts. Account locked for this demo session." };
    if (email.trim().toLowerCase() === DEMO_USER.email && password === DEMO_USER.password) {
      setUser({ name: DEMO_USER.name, role: DEMO_USER.role });
      setAttempts(0);
      return { ok: true };
    }
    setAttempts((n) => n + 1);
    return { ok: false, error: `Wrong email or password. ${MAX_ATTEMPTS - attempts - 1} attempts left.` };
  };

  const logout = () => setUser(null);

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
    () => ({ loans, audit, user, loading, login, logout, addLoan, addPayment }),
    [loans, audit, user, loading, attempts]
  );

  return <LoanContext.Provider value={value}>{children}</LoanContext.Provider>;
}