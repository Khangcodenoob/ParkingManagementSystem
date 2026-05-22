/**
 * PageHeader
 * Props:
 *  title    : string
 *  subtitle : string (optional)
 *  actions  : ReactNode (optional) — right-side buttons
 */
const PageHeader = ({ title, subtitle, actions }) => {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Title block */}
      <div>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">{title}</h2>
        {subtitle && (
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        )}
      </div>

      {/* Action slot */}
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
