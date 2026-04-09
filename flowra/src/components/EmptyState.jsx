function EmptyState({ icon = '🌸', title, message }) {
  return (
    <div className="text-center py-5">
      <div style={{ fontSize: '4rem' }}>{icon}</div>
      <h4 className="mt-3 fw-bold">{title}</h4>
      {message && <p className="text-muted">{message}</p>}
    </div>
  )
}

export default EmptyState