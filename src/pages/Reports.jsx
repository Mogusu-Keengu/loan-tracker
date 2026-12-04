// import { useState } from "react";
// import { useMutation, useQuery } from "convex/react";
// import { api } from "../../convex/_generated/api";
// import GlassCard from "../components/GlassCard";
// import ReportRow from "../components/ReportRow";
// import { useLoans } from "../context/LoanContext";
// import { analyseLoan } from "../utils/loanMath";
// import { buildWeeklyReport } from "../utils/reportBuilder";
// import { downloadFromUrl, saveBlob } from "../utils/download";
// import { dateTimeLabel } from "../utils/format";
// import { getMonday, missedWeeks, weekRange, weekTitle } from "../utils/week";

// export default function Reports() {
//   const { loans, canEdit } = useLoans();
//   const reports = useQuery(api.reports.list);
//   const getUploadUrl = useMutation(api.reports.generateUploadUrl);
//   const saveReport = useMutation(api.reports.save);

//   const [busy, setBusy] = useState(false);
//   const [message, setMessage] = useState(null);

//   const thisWeek = getMonday();
//   const hasActive = loans.some((l) => analyseLoan(l).status !== "completed");

//   if (reports === undefined) return <p className="text-white/60">Loading reports...</p>;

//   const current = reports.find((r) => r.weekStart === thisWeek);

//   // Saved reports and skipped weeks, newest first
//   const archive = [
//     ...reports.map((r) => ({ type: "report", ...r })),
//     ...missedWeeks(reports, thisWeek).map((weekStart) => ({ type: "missed", weekStart })),
//   ].sort((a, b) => b.weekStart.localeCompare(a.weekStart));

//   const generate = async () => {
//     setBusy(true);
//     setMessage(null);
//     try {
//       const { blob, stats, week, year, fileName } = await buildWeeklyReport(loans, thisWeek);

//       // Upload the file to the cloud, then record it against this week
//       const uploadUrl = await getUploadUrl();
//       const upload = await fetch(uploadUrl, { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
//       if (!upload.ok) throw new Error("Upload failed");
//       const { storageId } = await upload.json();

//       const result = await saveReport({ weekStart: thisWeek, weekNumber: week, year, fileName, storageId, ...stats });
//       saveBlob(blob, fileName);

//       setMessage({
//         ok: true,
//         text: result.saved
//           ? `${weekTitle(thisWeek)} saved to the archive and downloaded.`
//           : "This week's report was already saved. Your copy was downloaded.",
//       });
//     } catch (err) {
//       setMessage({ ok: false, text: "Could not create the report. Please try again." });
//     } finally {
//       setBusy(false);
//     }
//   };

//   return (
//     <div className="space-y-5">
//       <header>
//         <h2 className="text-3xl font-extrabold">Weekly reports</h2>
//         <p className="text-white/60">
//           Every Monday, download the summary of all active loans, their instalments and the amount left. Each week is kept here.
//         </p>
//       </header>

//       <GlassCard className="space-y-3">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div>
//             <h3 className="text-lg font-bold">This week: {weekTitle(thisWeek)}</h3>
//             <p className="text-sm text-white/60">{weekRange(thisWeek)}</p>
//           </div>

//           {current ? (
//             <button
//               onClick={() => downloadFromUrl(current.url, current.fileName)}
//               className="rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2 font-bold text-[#0a0e1f]"
//             >
//               Download again
//             </button>
//           ) : (
//             <button
//               onClick={generate}
//               disabled={busy || !hasActive}
//               className="rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2 font-bold text-white disabled:opacity-40"
//             >
//               {busy ? "Preparing..." : "Generate and download"}
//             </button>
//           )}
//         </div>

//         {current ? (
//           <p className="text-sm text-emerald-300">
//             Downloaded and saved {dateTimeLabel(current.generatedAt)} by {current.generatedBy}.
//           </p>
//         ) : (
//           <p className="text-sm text-orange-300">
//             {hasActive ? "This week's report has not been downloaded yet." : "No active loans to report on yet."}
//           </p>
//         )}

//         {message && (
//           <p className={`text-sm ${message.ok ? "text-emerald-300" : "text-rose-300"}`} role="status">
//             {message.text}
//           </p>
//         )}
//       </GlassCard>

//       <div className="space-y-3">
//         <h3 className="text-lg font-bold">Archive</h3>
//         {archive.length === 0 && <p className="text-white/60">No reports saved yet.</p>}
//         {archive.map((row) => (
//           <ReportRow key={row.weekStart} row={row} />
//         ))}
//       </div>
//     </div>
//   );
// }



import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import GlassCard from "../components/GlassCard";
import ReportRow from "../components/ReportRow";
import { useLoans } from "../context/LoanContext";
import { analyseLoan } from "../utils/loanMath";
import { buildWeeklyReport } from "../utils/reportBuilder";
import { downloadFromUrl, saveBlob } from "../utils/download";
import { dateTimeLabel } from "../utils/format";
import { getMonday, missedWeeks, weekRange, weekTitle } from "../utils/week";

export default function Reports() {
  const { loans, canEdit } = useLoans();
  const reports = useQuery(api.reports.list);
  const getUploadUrl = useMutation(api.reports.generateUploadUrl);
  const saveReport = useMutation(api.reports.save);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const thisWeek = getMonday();
  const hasActive = loans.some((l) => analyseLoan(l).status !== "completed");

  if (reports === undefined) return <p className="text-white/60">Loading reports...</p>;

  const current = reports.find((r) => r.weekStart === thisWeek);

  // Saved reports and skipped weeks, newest first
  const archive = [
    ...reports.map((r) => ({ type: "report", ...r })),
    ...missedWeeks(reports, thisWeek).map((weekStart) => ({ type: "missed", weekStart })),
  ].sort((a, b) => b.weekStart.localeCompare(a.weekStart));

  const generate = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const { blob, stats, week, year, fileName } = await buildWeeklyReport(loans, thisWeek);

      // Upload the file to the cloud, then record it against this week
      const uploadUrl = await getUploadUrl();
      const upload = await fetch(uploadUrl, { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
      if (!upload.ok) throw new Error("Upload failed");
      const { storageId } = await upload.json();

      const result = await saveReport({ weekStart: thisWeek, weekNumber: week, year, fileName, storageId, ...stats });
      saveBlob(blob, fileName);

      setMessage({
        ok: true,
        text: result.saved
          ? `${weekTitle(thisWeek)} saved to the archive and downloaded.`
          : "This week's report was already saved. Your copy was downloaded.",
      });
    } catch (err) {
      setMessage({ ok: false, text: "Could not create the report. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h2 className="text-3xl font-extrabold">Weekly reports</h2>
        <p className="text-white/60">
          {canEdit
            ? "Every Monday, download the summary of all active loans, their instalments and the amount left. Each week is kept here."
            : "The weekly summary of all active loans, their instalments and the amount left. You can download any saved week."}
        </p>
      </header>

      <GlassCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold">This week: {weekTitle(thisWeek)}</h3>
            <p className="text-sm text-white/60">{weekRange(thisWeek)}</p>
          </div>

          {current ? (
            <button
              onClick={() => downloadFromUrl(current.url, current.fileName)}
              className="rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2 font-bold text-[#0a0e1f]"
            >
              {canEdit ? "Download again" : "Download"}
            </button>
          ) : (
            // Only Super Admins can generate (the server enforces this too)
            canEdit && (
              <button
                onClick={generate}
                disabled={busy || !hasActive}
                className="rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2 font-bold text-white disabled:opacity-40"
              >
                {busy ? "Preparing..." : "Generate and download"}
              </button>
            )
          )}
        </div>

        {current ? (
          <p className="text-sm text-emerald-300">
            Saved {dateTimeLabel(current.generatedAt)} by {current.generatedBy}.
          </p>
        ) : (
          <p className="text-sm text-orange-300">
            {!hasActive
              ? "No active loans to report on yet."
              : canEdit
              ? "This week's report has not been downloaded yet."
              : "The Super Admin has not generated this week's report yet."}
          </p>
        )}

        {message && (
          <p className={`text-sm ${message.ok ? "text-emerald-300" : "text-rose-300"}`} role="status">
            {message.text}
          </p>
        )}
      </GlassCard>

      <div className="space-y-3">
        <h3 className="text-lg font-bold">Archive</h3>
        {archive.length === 0 && <p className="text-white/60">No reports saved yet.</p>}
        {archive.map((row) => (
          <ReportRow key={row.weekStart} row={row} />
        ))}
      </div>
    </div>
  );
}