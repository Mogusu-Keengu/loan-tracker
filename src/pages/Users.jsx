// import { useState } from "react";
// import { useMutation, useQuery } from "convex/react";
// import { api } from "../../convex/_generated/api";
// import Field from "../components/Field";
// import GlassCard from "../components/GlassCard";
// import { useLoans } from "../context/LoanContext";
// import { errorText } from "../utils/errorText";
// import { dateLabel } from "../utils/format";
// import { formatCode, generateInviteCode } from "../utils/inviteCode";

// const ROLE_LABEL = { admin: "Admin", staff: "Staff" };

// export default function Users() {
//   const { user } = useLoans();
//   const users = useQuery(api.users.listUsers);
//   const invites = useQuery(api.users.listInvites);

//   const createInvite = useMutation(api.users.createInvite);
//   const revokeInvite = useMutation(api.users.revokeInvite);
//   const setUserStatus = useMutation(api.users.setUserStatus);
//   const setUserRole = useMutation(api.users.setUserRole);
//   const unlockUser = useMutation(api.users.unlockUser);

//   const [label, setLabel] = useState("");
//   const [role, setRole] = useState("staff");
//   const [newInvite, setNewInvite] = useState(null); // { label, code, expiresAt } shown once
//   const [error, setError] = useState("");

//   // Runs any admin action and shows the server's message if it fails
//   const run = async (action) => {
//     setError("");
//     try {
//       await action();
//     } catch (err) {
//       setError(errorText(err));
//     }
//   };

//   const invite = (e) => {
//     e.preventDefault();
//     run(async () => {
//       const code = generateInviteCode();
//       const { expiresAt } = await createInvite({ label, role, code });
//       setNewInvite({ label, code, expiresAt });
//       setLabel("");
//     });
//   };

//   if (users === undefined || invites === undefined) return <p className="text-white/60">Loading users...</p>;

//   const team = users.filter((u) => u.role);
//   const pending = users.filter((u) => !u.role && u.status === "pending");
//   const openInvites = invites.filter((i) => i.state !== "used");

//   return (
//     <div className="space-y-6">
//       <header>
//         <h2 className="text-3xl font-extrabold">Users</h2>
//         <p className="text-white/60">Invite people, choose what they can do, and switch them off if needed.</p>
//       </header>

//       {error && <p className="rounded-xl bg-rose-500/20 p-3 text-sm text-rose-200" role="alert">{error}</p>}

//       <GlassCard className="space-y-3">
//         <h3 className="font-bold">Invite someone</h3>
//         <form onSubmit={invite} className="grid gap-3 sm:grid-cols-3">
//           <Field label="Who is it for?"><input className="input" value={label} onChange={(e) => setLabel(e.target.value)} required /></Field>
//           <Field label="Role">
//             <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
//               <option value="staff">Staff: loans and repayments</option>
//               <option value="admin">Admin: everything</option>
//             </select>
//           </Field>
//           <button className="self-end rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 font-bold">Create invite</button>
//         </form>

//         {newInvite && (
//           <div className="rounded-xl bg-emerald-400/15 p-4 ring-1 ring-emerald-300/40">
//             <p className="text-sm text-emerald-200">Give this code to {newInvite.label}. It is shown only now and works once.</p>
//             <p className="my-2 font-mono text-3xl font-extrabold tracking-widest">{formatCode(newInvite.code)}</p>
//             <p className="text-xs text-white/70">Expires {dateLabel(newInvite.expiresAt)}. Share it by phone or in person.</p>
//             <button onClick={() => navigator.clipboard?.writeText(formatCode(newInvite.code))} className="mt-2 text-sm text-cyan-300 hover:underline">Copy code</button>
//           </div>
//         )}
//       </GlassCard>

//       {openInvites.length > 0 && (
//         <GlassCard className="space-y-2">
//           <h3 className="font-bold">Invites</h3>
//           {openInvites.map((i) => (
//             <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm">
//               <span>{i.label} · {ROLE_LABEL[i.role]} · {i.state === "expired" ? <span className="text-rose-300">expired</span> : `expires ${dateLabel(i.expiresAt)}`}</span>
//               <button onClick={() => run(() => revokeInvite({ inviteId: i.id }))} className="text-rose-300 hover:underline">Cancel</button>
//             </div>
//           ))}
//         </GlassCard>
//       )}

//       <GlassCard className="space-y-2">
//         <h3 className="font-bold">Team</h3>
//         {team.map((u) => {
//           const isYou = u.id === user.id;
//           return (
//             <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2 text-sm">
//               <div>
//                 <p className="font-semibold">{u.name} {isYou && <span className="text-white/60">(you)</span>}</p>
//                 <p className="text-xs text-white/60">Username: {u.username}</p>
//               </div>
//               <div className="flex items-center gap-3">
//                 <select className="input w-auto" value={u.role} disabled={isYou} onChange={(e) => run(() => setUserRole({ userId: u.id, role: e.target.value }))}>
//                   <option value="staff">Staff</option>
//                   <option value="admin">Admin</option>
//                 </select>
//                 {u.status === "disabled" && <span className="text-rose-300">Disabled</span>}
//                 {!isYou && (
//                   <button onClick={() => run(() => setUserStatus({ userId: u.id, status: u.status === "active" ? "disabled" : "active" }))} className={u.status === "active" ? "text-rose-300 hover:underline" : "text-emerald-300 hover:underline"}>
//                     {u.status === "active" ? "Disable" : "Enable"}
//                   </button>
//                 )}
//               </div>
//             </div>
//           );
//         })}
//       </GlassCard>

//       {pending.length > 0 && (
//         <GlassCard className="space-y-2">
//           <h3 className="font-bold">Waiting for a code</h3>
//           <p className="text-xs text-white/60">These accounts exist but have no access. If it is someone you invited, they just need to enter their code.</p>
//           {pending.map((u) => (
//             <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm">
//               <span>Username: {u.username} {u.locked && <span className="text-rose-300">· locked after wrong codes</span>}</span>
//               {u.locked && <button onClick={() => run(() => unlockUser({ userId: u.id }))} className="text-cyan-300 hover:underline">Unlock</button>}
//             </div>
//           ))}
//         </GlassCard>
//       )}
//     </div>
//   );
// }


import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import Field from "../components/Field";
import GlassCard from "../components/GlassCard";
import { useLoans } from "../context/LoanContext";
import { errorText } from "../utils/errorText";
import { dateLabel } from "../utils/format";
import { formatCode, generateInviteCode } from "../utils/inviteCode";

const ROLE_LABEL = { superadmin: "Super Admin", manager: "Manager" };

export default function Users() {
  const { user, canEdit } = useLoans();
  const users = useQuery(api.users.listUsers);
  const invites = useQuery(api.users.listInvites);

  const createInvite = useMutation(api.users.createInvite);
  const revokeInvite = useMutation(api.users.revokeInvite);
  const setUserStatus = useMutation(api.users.setUserStatus);
  const setUserRole = useMutation(api.users.setUserRole);
  const unlockUser = useMutation(api.users.unlockUser);

  const [label, setLabel] = useState("");
  const [role, setRole] = useState("manager");
  const [newInvite, setNewInvite] = useState(null); // { label, code, expiresAt } shown once
  const [error, setError] = useState("");

  // Runs any Super Admin action and shows the server's message if it fails
  const run = async (action) => {
    setError("");
    try {
      await action();
    } catch (err) {
      setError(errorText(err));
    }
  };

  const invite = (e) => {
    e.preventDefault();
    run(async () => {
      const code = generateInviteCode();
      const { expiresAt } = await createInvite({ label, role, code });
      setNewInvite({ label, code, expiresAt });
      setLabel("");
    });
  };

  if (users === undefined || invites === undefined) return <p className="text-white/60">Loading users...</p>;

  const team = users.filter((u) => u.role);
  const pending = users.filter((u) => !u.role && u.status === "pending");
  const openInvites = invites.filter((i) => i.state !== "used");

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-3xl font-extrabold">Users</h2>
        <p className="text-white/60">
          {canEdit ? "Invite people, choose what they can do, and switch them off if needed." : "Everyone with access to LoanDesk. Only a Super Admin can change this."}
        </p>
      </header>

      {error && <p className="rounded-xl bg-rose-500/20 p-3 text-sm text-rose-200" role="alert">{error}</p>}

      {canEdit && (
        <GlassCard className="space-y-3">
          <h3 className="font-bold">Invite someone</h3>
          <form onSubmit={invite} className="grid gap-3 sm:grid-cols-3">
            <Field label="Who is it for?"><input className="input" value={label} onChange={(e) => setLabel(e.target.value)} required /></Field>
            <Field label="Role">
              <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="manager">Manager: sees everything, changes nothing</option>
                <option value="superadmin">Super Admin: everything</option>
              </select>
            </Field>
            <button className="self-end rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 font-bold">Create invite</button>
          </form>

          {newInvite && (
            <div className="rounded-xl bg-emerald-400/15 p-4 ring-1 ring-emerald-300/40">
              <p className="text-sm text-emerald-200">Give this code to {newInvite.label}. It is shown only now and works once.</p>
              <p className="my-2 font-mono text-3xl font-extrabold tracking-widest">{formatCode(newInvite.code)}</p>
              <p className="text-xs text-white/70">Expires {dateLabel(newInvite.expiresAt)}. Share it by phone or in person.</p>
              <button onClick={() => navigator.clipboard?.writeText(formatCode(newInvite.code))} className="mt-2 text-sm text-cyan-300 hover:underline">Copy code</button>
            </div>
          )}
        </GlassCard>
      )}

      {openInvites.length > 0 && (
        <GlassCard className="space-y-2">
          <h3 className="font-bold">Invites</h3>
          {openInvites.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm">
              <span>{i.label} · {ROLE_LABEL[i.role] ?? i.role} · {i.state === "expired" ? <span className="text-rose-300">expired</span> : `expires ${dateLabel(i.expiresAt)}`}</span>
              {canEdit && <button onClick={() => run(() => revokeInvite({ inviteId: i.id }))} className="text-rose-300 hover:underline">Cancel</button>}
            </div>
          ))}
        </GlassCard>
      )}

      <GlassCard className="space-y-2">
        <h3 className="font-bold">Team</h3>
        {team.map((u) => {
          const isYou = u.id === user.id;
          return (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2 text-sm">
              <div>
                <p className="font-semibold">{u.name} {isYou && <span className="text-white/60">(you)</span>}</p>
                <p className="text-xs text-white/60">Username: {u.username}</p>
              </div>
              <div className="flex items-center gap-3">
                {canEdit ? (
                  <select className="input w-auto" value={u.role} disabled={isYou} onChange={(e) => run(() => setUserRole({ userId: u.id, role: e.target.value }))}>
                    <option value="manager">Manager</option>
                    <option value="superadmin">Super Admin</option>
                  </select>
                ) : (
                  <span className="text-white/80">{ROLE_LABEL[u.role] ?? u.role}</span>
                )}
                {u.status === "disabled" && <span className="text-rose-300">Disabled</span>}
                {canEdit && !isYou && (
                  <button onClick={() => run(() => setUserStatus({ userId: u.id, status: u.status === "active" ? "disabled" : "active" }))} className={u.status === "active" ? "text-rose-300 hover:underline" : "text-emerald-300 hover:underline"}>
                    {u.status === "active" ? "Disable" : "Enable"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </GlassCard>

      {pending.length > 0 && (
        <GlassCard className="space-y-2">
          <h3 className="font-bold">Waiting for a code</h3>
          <p className="text-xs text-white/60">These accounts exist but have no access. If it is someone you invited, they just need to enter their code.</p>
          {pending.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm">
              <span>Username: {u.username} {u.locked && <span className="text-rose-300">· locked after wrong codes</span>}</span>
              {canEdit && u.locked && <button onClick={() => run(() => unlockUser({ userId: u.id }))} className="text-cyan-300 hover:underline">Unlock</button>}
            </div>
          ))}
        </GlassCard>
      )}
    </div>
  );
}