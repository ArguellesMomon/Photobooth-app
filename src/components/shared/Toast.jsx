import './Toast.css';

/**
 * Toast
 * Small floating notification with an optional action button (used
 * for "Photo deleted — Undo").
 */
function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <span>{toast.message}</span>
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
