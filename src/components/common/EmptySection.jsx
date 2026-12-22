export default function EmptySection({ message = 'Sin información disponible' }) {
  return (
    <div className="lb-dashboard__section">
      <div className="lb-dashboard__card text-center py-5">
        <p className="lb-dashboard__muted mb-0">{message}</p>
      </div>
    </div>
  )
}
