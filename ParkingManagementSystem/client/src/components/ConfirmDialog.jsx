import { useEffect } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";

/**
 * ConfirmDialog — replaces window.confirm()
 * Props:
 *  open      : boolean
 *  title     : string
 *  message   : string
 *  onConfirm : () => void
 *  onCancel  : () => void
 *  confirmText : string (default "Xác nhận")
 *  cancelText  : string (default "Hủy")
 *  variant     : "danger" | "warning" | "default"
 */

const variantMap = {
  danger:  { icon: <Trash2 size={22} />,        iconBg: "bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-400",    btn: "btn-danger"   },
  warning: { icon: <AlertTriangle size={22} />,  iconBg: "bg-yellow-100 text-yellow-600 dark:bg-yellow-950/40 dark:text-yellow-400", btn: "btn-primary" },
  default: { icon: <AlertTriangle size={22} />,  iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",  btn: "btn-primary"  },
};

const ConfirmDialog = ({
  open,
  title = "Xác nhận",
  message,
  onConfirm,
  onCancel,
  confirmText = "Xác nhận",
  cancelText  = "Hủy",
  variant     = "danger",
}) => {
  const v = variantMap[variant] ?? variantMap.default;

  /* Escape key to cancel */
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4
                 bg-black/40 backdrop-blur-sm animate-fade-in"
      onClick={onCancel}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-white shadow-2xl animate-fade-in-up dark:bg-slate-900 dark:ring-1 dark:ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onCancel}
          className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center
                     rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X size={16} />
        </button>

        {/* Content */}
        <div className="flex flex-col items-center px-6 pb-6 pt-8 text-center">
          {/* Icon */}
          <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full ${v.iconBg}`}>
            {v.icon}
          </div>

          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
          {message && (
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{message}</p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-2 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
          <button className="btn-outline flex-1" onClick={onCancel}>
            {cancelText}
          </button>
          <button className={`${v.btn} flex-1`} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
