/**
 * Loading
 * Props:
 *  text     : string (default "Đang tải dữ liệu...")
 *  fullPage : boolean — centres in the full viewport
 *  size     : "sm" | "md" | "lg"
 */

const sizeMap = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-8 w-8 border-[3px]",
};

const Loading = ({
  text = "Đang tải dữ liệu...",
  fullPage = false,
  size = "md",
}) => {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`animate-spin rounded-full border-slate-200 border-t-brand-600 dark:border-slate-600 ${sizeMap[size] ?? sizeMap.md}`}
      />
      {text && (
        <p className="text-sm text-slate-500 dark:text-slate-400">{text}</p>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm dark:bg-slate-950/80">
        {spinner}
      </div>
    );
  }

  return (
    <div className="card flex items-center justify-center py-14">
      {spinner}
    </div>
  );
};

export default Loading;
