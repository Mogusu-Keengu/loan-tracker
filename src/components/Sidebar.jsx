



// import { useLoans } from "../context/LoanContext";

// const LINKS = [
//   { id: "dashboard", label: "Analytics", icon: "◔", adminOnly: true },
//   { id: "borrowers", label: "Borrowers", icon: "☰" },
//   { id: "reports", label: "Reports", icon: "▤", adminOnly: true },
//   { id: "audit", label: "Audit log", icon: "✎", adminOnly: true },
//   { id: "users", label: "Users", icon: "⚑", adminOnly: true },
// ];

// export default function Sidebar({ page, onNavigate, onNewLoan }) {
//   const { user, isAdmin, logout } = useLoans();
//   const links = LINKS.filter((l) => isAdmin || !l.adminOnly);

//   return (
//     <aside className="glass flex shrink-0 flex-row items-center gap-2 overflow-x-auto p-3 md:w-60 md:flex-col md:items-stretch md:gap-1 md:rounded-none md:p-5">
//       <h1 className="px-2 text-xl font-extrabold md:mb-4">
//         <span className="bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">LoanDesk</span>
//       </h1>

//       <button onClick={onNewLoan}
//         className="rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2 font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:brightness-110 md:mb-3">
//         + New loan
//       </button>

//       {links.map((l) => (
//         <button key={l.id} onClick={() => onNavigate(l.id)}
//           className={`rounded-xl px-4 py-2 text-left transition ${page === l.id ? "bg-white/15 font-semibold text-white" : "text-white/70 hover:bg-white/10"}`}>
//           <span className="mr-2">{l.icon}</span>{l.label}
//         </button>
//       ))}

//       <div className="ml-auto md:mt-auto md:ml-0 md:border-t md:border-white/10 md:pt-4">
//         <p className="hidden text-sm font-semibold md:block">{user.name}</p>
//         <p className="hidden text-xs text-white/60 md:block">{isAdmin ? "Admin" : "Staff"}</p>
//         <button onClick={logout} className="text-sm text-rose-300 hover:underline md:mt-2">Sign out</button>
//       </div>
//     </aside>
//   );
// }


import { useLoans } from "../context/LoanContext";

const LINKS = [
  { id: "dashboard", label: "Analytics", icon: "◔" },
  { id: "borrowers", label: "Borrowers", icon: "☰" },
  { id: "reports", label: "Reports", icon: "▤" },
  { id: "audit", label: "Audit log", icon: "✎" },
  { id: "users", label: "Users", icon: "⚑" },
  { id: "settings", label: "Settings", icon: "⚙" },
];

const ROLE_LABEL = { superadmin: "Super Admin", manager: "Manager" };

export default function Sidebar({ page, onNavigate, onNewLoan }) {
  const { user, canEdit, logout } = useLoans();

  return (
    <aside className="glass flex shrink-0 flex-row items-center gap-2 overflow-x-auto p-3 md:w-60 md:flex-col md:items-stretch md:gap-1 md:rounded-none md:p-5">
      <h1 className="px-2 text-xl font-extrabold md:mb-4">
        <span className="bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">LoanDesk</span>
      </h1>

      {canEdit && (
        <button onClick={onNewLoan}
          className="rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2 font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:brightness-110 md:mb-3">
          + New loan
        </button>
      )}

      {LINKS.map((l) => (
        <button key={l.id} onClick={() => onNavigate(l.id)}
          className={`rounded-xl px-4 py-2 text-left transition ${page === l.id ? "bg-white/15 font-semibold text-white" : "text-white/70 hover:bg-white/10"}`}>
          <span className="mr-2">{l.icon}</span>{l.label}
        </button>
      ))}

      <div className="ml-auto md:mt-auto md:ml-0 md:border-t md:border-white/10 md:pt-4">
        <p className="hidden text-sm font-semibold md:block">{user.name}</p>
        <p className="hidden text-xs text-white/60 md:block">{ROLE_LABEL[user.role] ?? user.role}</p>
        <button onClick={logout} className="text-sm text-rose-300 hover:underline md:mt-2">Sign out</button>
      </div>
    </aside>
  );
}