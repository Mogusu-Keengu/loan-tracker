import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Modal from "./components/Modal";
import LoanForm from "./components/LoanForm";
import LoanDetail from "./components/LoanDetail";
import Dashboard from "./pages/Dashboard";
import Borrowers from "./pages/Borrowers";
import AuditLog from "./pages/AuditLog";
import Login from "./pages/Login";
import { useLoans } from "./context/LoanContext";
import Reports from "./pages/Reports";
import ReportBanner from "./components/ReportBanner";

export default function App() {
  const { user, loans, loading } = useLoans();
  const [page, setPage] = useState("dashboard");
  const [openLoanId, setOpenLoanId] = useState(null);
  const [showNewLoan, setShowNewLoan] = useState(false);

  if (!user) return <Backdrop><Login /></Backdrop>;

    if (loading) return <Backdrop><p className="p-8 text-white/70">Loading your loans...</p></Backdrop>;

  // Always read the loan from state so the modal updates after a repayment
  const openLoan = loans.find((l) => l.id === openLoanId);

  return (
    <Backdrop>
      <div className="flex min-h-screen flex-col md:flex-row">
        <Sidebar page={page} onNavigate={setPage} onNewLoan={() => setShowNewLoan(true)} />
        <main className="flex-1 p-4 md:p-8">
          {page === "dashboard" && <ReportBanner onGo={() => setPage("reports")} />}
          {page === "dashboard" && <Dashboard onOpenLoan={setOpenLoanId} />}
          {page === "borrowers" && <Borrowers onOpenLoan={setOpenLoanId} />}
          {page === "reports" && <Reports />}
          {page === "audit" && <AuditLog />}
        </main>
      </div>

      {showNewLoan && <Modal title="New loan" onClose={() => setShowNewLoan(false)}><LoanForm onDone={() => { setShowNewLoan(false); setPage("borrowers"); }} /></Modal>}
      {openLoan && <Modal title={openLoan.borrower} wide onClose={() => setOpenLoanId(null)}><LoanDetail loan={openLoan} /></Modal>}
    </Backdrop>
  );
}

// Colourful blurred blobs sit behind the glass cards
// function Backdrop({ children }) {
//   return (
//     <div className="relative min-h-screen overflow-hidden">
//       <div className="pointer-events-none fixed -top-32 -left-24 h-96 w-96 rounded-full bg-violet-600/40 blur-3xl" />
//       <div className="pointer-events-none fixed top-1/3 -right-24 h-96 w-96 rounded-full bg-cyan-500/30 blur-3xl" />
//       <div className="pointer-events-none fixed -bottom-32 left-1/3 h-96 w-96 rounded-full bg-fuchsia-600/30 blur-3xl" />
//       <div className="relative">{children}</div>
//     </div>
//   );
// }

// A soft violet glow at the top sits behind the glass cards
function Backdrop({ children }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none fixed -top-32 -left-24 h-96 w-96 rounded-full bg-violet-600/40 blur-3xl" />
      <div className="relative">{children}</div>
    </div>
  );
}
