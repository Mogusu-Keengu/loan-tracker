export default function GlassCard({ className = "", children }) {
  return <div className={`glass rounded-2xl p-5 ${className}`}>{children}</div>;
}
