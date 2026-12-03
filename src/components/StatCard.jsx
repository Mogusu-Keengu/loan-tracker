import GlassCard from "./GlassCard";
import { AMOUNT_COLORS } from "../utils/colors";

// `kind` is a key of AMOUNT_COLORS (capital, interest, overdue, ...)
export default function StatCard({ label, value, hint, kind = "neutral" }) {
  const color = AMOUNT_COLORS[kind];
  return (
    <GlassCard className={`bg-gradient-to-br ${color.card} to-transparent`}>
      <p className="text-sm text-white/70">{label}</p>
      <p className={`mt-1 text-2xl font-extrabold ${color.text}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-white/60">{hint}</p>}
    </GlassCard>
  );
}