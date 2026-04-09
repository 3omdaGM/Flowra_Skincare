import useUiStore from '../store/uiStore'

function Toast() {
  const { toasts, removeToast } = useUiStore()

  if (toasts.length === 0) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`alert ${
            toast.type === 'success'
              ? 'alert-success'
              : toast.type === 'error'
              ? 'alert-danger'
              : 'alert-info'
          } alert-dismissible shadow`}
          style={{ minWidth: '280px' }}
        >
          {toast.message}
          <button
            type="button"
            className="btn-close"
            onClick={() => removeToast(toast.id)}
          />
        </div>
      ))}
    </div>
  )
}

export default Toast