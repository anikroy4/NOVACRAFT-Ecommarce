import { X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { dismissToast, selectToasts } from '../store/slices/uiSlice.js';

export default function ToastContainer() {
  const dispatch = useDispatch();
  const toasts = useSelector(selectToasts);
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast">
          <div className="grid gap-1">
            <span>{toast.message}</span>
            {toast.link && (
              <a href={toast.link} target="_blank" rel="noreferrer">
                {toast.linkLabel || 'View preview'}
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={() => dispatch(dismissToast(toast.id))}
            aria-label="Dismiss notification"
            className="cursor-pointer border-0 bg-transparent p-0.5 text-zinc-400 transition-colors hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
