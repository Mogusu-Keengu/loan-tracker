



// import { useState } from "react";
// import Sidebar from "./components/Sidebar";
// import Modal from "./components/Modal";
// import LoanForm from "./components/LoanForm";
// import LoanDetail from "./components/LoanDetail";
// import ReportBanner from "./components/ReportBanner";
// import Dashboard from "./pages/Dashboard";
// import Borrowers from "./pages/Borrowers";
// import Reports from "./pages/Reports";
// import AuditLog from "./pages/AuditLog";
// import Users from "./pages/Users";
// import Login from "./pages/Login";
// import Activation from "./pages/Activation";
// import { useLoans } from "./context/LoanContext";

// export default function App() {
//   const { authState, isAdmin, loans, loading } = useLoans();
//   const [page, setPage] = useState("dashboard");
//   const [openLoanId, setOpenLoanId] = useState(null);
//   const [showNewLoan, setShowNewLoan] = useState(false);

//   if (authState === "loading") return <Backdrop><Message text="Loading..." /></Backdrop>;
//   if (authState === "signedOut") return <Backdrop><Login /></Backdrop>;
//   if (authState !== "active") return <Backdrop><Activation /></Backdrop>;
//   if (loading) return <Backdrop><Message text="Loading your loans..." /></Backdrop>;

//   // Staff can only ever see the borrowers page
//   const view = isAdmin ? page : "borrowers";

//   // Always read the loan from state so the modal updates after a repayment
//   const openLoan = loans.find((l) => l.id === openLoanId);

//   return (
//     <Backdrop>
//       <div className="flex min-h-screen flex-col md:flex-row">
//         <Sidebar page={view} onNavigate={setPage} onNewLoan={() => setShowNewLoan(true)} />
//         <main className="flex-1 p-4 md:p-8">
//           {view === "dashboard" && <ReportBanner onGo={() => setPage("reports")} />}
//           {view === "dashboard" && <Dashboard onOpenLoan={setOpenLoanId} />}
//           {view === "borrowers" && <Borrowers onOpenLoan={setOpenLoanId} />}
//           {view === "reports" && <Reports />}
//           {view === "audit" && <AuditLog />}
//           {view === "users" && <Users />}
//         </main>
//       </div>

//       {showNewLoan && <Modal title="New loan" onClose={() => setShowNewLoan(false)}><LoanForm onDone={() => { setShowNewLoan(false); setPage("borrowers"); }} /></Modal>}
//       {openLoan && <Modal title={openLoan.borrower} wide onClose={() => setOpenLoanId(null)}><LoanDetail loan={openLoan} /></Modal>}
//     </Backdrop>
//   );
// }

// function Message({ text }) {
//   return <p className="p-8 text-white/70">{text}</p>;
// }

// // A soft violet glow at the top sits behind the glass cards
// function Backdrop({ children }) {
//   return (
//     <div className="relative min-h-screen overflow-hidden">
//       <div className="pointer-events-none fixed -top-32 -left-24 h-96 w-96 rounded-full bg-violet-600/40 blur-3xl" />
//       <div className="relative">{children}</div>
//     </div>
//   );
// }

import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Modal from "./components/Modal";
import LoanForm from "./components/LoanForm";
import LoanDetail from "./components/LoanDetail";
import ReportBanner from "./components/ReportBanner";
import Dashboard from "./pages/Dashboard";
import Borrowers from "./pages/Borrowers";
import Reports from "./pages/Reports";
import AuditLog from "./pages/AuditLog";
import Users from "./pages/Users";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Activation from "./pages/Activation";
import { useLoans } from "./context/LoanContext";

export default function App() {
  const { authState, canEdit, loans, loading } = useLoans();
  const [page, setPage] = useState("dashboard");
  const [openLoanId, setOpenLoanId] = useState(null);
  const [showNewLoan, setShowNewLoan] = useState(false);

  if (authState === "loading") return <Backdrop><Message text="Loading..." /></Backdrop>;
  if (authState === "signedOut") return <Backdrop><Login /></Backdrop>;
  if (authState !== "active") return <Backdrop><Activation /></Backdrop>;
  if (loading) return <Backdrop><Message text="Loading your loans..." /></Backdrop>;

  // Always read the loan from state so the modal updates after a repayment
  const openLoan = loans.find((l) => l.id === openLoanId);

  return (
    <Backdrop>
      <div className="flex min-h-screen flex-col md:flex-row">
        <Sidebar page={page} onNavigate={setPage} onNewLoan={() => setShowNewLoan(true)} />
        <main className="flex-1 p-4 md:p-8">
          {/* Only Super Admins can generate the report, so only they get the reminder */}
          {page === "dashboard" && canEdit && <ReportBanner onGo={() => setPage("reports")} />}
          {page === "dashboard" && <Dashboard onOpenLoan={setOpenLoanId} />}
          {page === "borrowers" && <Borrowers onOpenLoan={setOpenLoanId} />}
          {page === "reports" && <Reports />}
          {page === "audit" && <AuditLog />}
          {page === "users" && <Users />}
          {page === "settings" && <Settings />}
        </main>
      </div>

      {canEdit && showNewLoan && <Modal title="New loan" onClose={() => setShowNewLoan(false)}><LoanForm onDone={() => { setShowNewLoan(false); setPage("borrowers"); }} /></Modal>}
      {openLoan && <Modal title={openLoan.borrower} wide onClose={() => setOpenLoanId(null)}><LoanDetail loan={openLoan} /></Modal>}
    </Backdrop>
  );
}

function Message({ text }) {
  return <p className="p-8 text-white/70">{text}</p>;
}

// A soft violet glow at the top sits behind the glass cards
function Backdrop({ children }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none fixed -top-32 -left-24 h-96 w-96 rounded-full bg-violet-600/40 blur-3xl" />
      <div className="relative">{children}</div>
    </div>
  );
}