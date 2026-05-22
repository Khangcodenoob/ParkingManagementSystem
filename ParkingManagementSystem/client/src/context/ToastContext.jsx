import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(null);

let _id = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  /* Add a toast — returns the id so caller can dismiss manually if needed */
  const toast = useCallback((message, type = "info", duration = 3500) => {
    const id = ++_id;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
    return id;
  }, []);

  /* Convenience helpers */
  const success = useCallback((msg, dur) => toast(msg, "success", dur), [toast]);
  const error   = useCallback((msg, dur) => toast(msg, "error",   dur), [toast]);
  const info    = useCallback((msg, dur) => toast(msg, "info",    dur), [toast]);
  const warning = useCallback((msg, dur) => toast(msg, "warning", dur), [toast]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast, success, error, info, warning, dismiss }}>
      {children}
      {/* Toast container rendered here so it's always on top */}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
};

/* ── Internal Toast container + item ───────────────────────── */
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from "lucide-react";

const icons = {
  success: <CheckCircle2 size={18} className="text-green-500" />,
  error:   <XCircle      size={18} className="text-red-500"   />,
  info:    <Info         size={18} className="text-blue-500"  />,
  warning: <AlertTriangle size={18} className="text-yellow-500" />,
};

const barColors = {
  success: "bg-green-500",
  error:   "bg-red-500",
  info:    "bg-blue-500",
  warning: "bg-yellow-500",
};

const ToastContainer = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed right-4 top-4 z-[200] flex flex-col gap-2 w-80">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-slide-in-right relative flex items-start gap-3 overflow-hidden
                     rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg
                     dark:border-slate-700 dark:bg-slate-900"
        >
          {/* Colored left bar */}
          <div className={`absolute left-0 top-0 h-full w-1 ${barColors[t.type] ?? barColors.info}`} />

          {/* Icon */}
          <div className="mt-0.5 shrink-0">{icons[t.type]}</div>

          {/* Message */}
          <p className="flex-1 text-sm text-slate-700 dark:text-slate-200">{t.message}</p>

          {/* Dismiss */}
          <button
            onClick={() => onDismiss(t.id)}
            className="mt-0.5 shrink-0 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastProvider;
