import './Toast.css';

/**
 * Toast
 * Small floating notification with an optional icon and an optional
 * action button (used for "Photo deleted — Undo").
 */
function Toast({ toast, isLeaving, onDismiss }) {
  if (!toast) return null;
  const Icon = toast.icon;

  return (
    <div className={`toast ${isLeaving ? 'toast-leaving' : ''}`} role="status">
      {Icon && (
        <span className="toast-icon">
          <Icon size={16} strokeWidth={2.25} />
        </span>
      )}
      <span className="toast-message">{toast.message}</span>
      {toast.actionLabel && (
        <button
          className="toast-action"
          onClick={() => {
            toast.onAction?.();
            onDismiss();
          }}
        >
          {toast.actionLabel}
        </button>
      )}
    </div>
  );
}

export default Toast;