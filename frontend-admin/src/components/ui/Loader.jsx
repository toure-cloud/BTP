export default function Loader({ size = 'md', color = 'amber' }) {
  const sizes = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-14 h-14 border-4',
  }
  const colors = {
    amber: 'border-amber-500',
    navy: 'border-navy-900',
    white: 'border-white',
  }
  return (
    <div
      className={`${sizes[size]} ${colors[color]} border-t-transparent rounded-full animate-spin`}
      role="status"
      aria-label="Chargement"
    />
  )
}
