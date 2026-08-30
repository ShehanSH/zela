import { useToast } from "../hooks/useToast";

export function ToastViewport() {
  const { toasts } = useToast();
  return (
    <div className="toast-viewport" aria-live="polite" aria-relevant="additions">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast" role="status">
          {toast.message}
        </div>
      ))}
    </div>
  );
}
