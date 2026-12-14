export default function StatusBadge({ label, color }) {
  return (
    <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${color}`}>
      {label}
    </span>
  )
}
