import { TrendingUp, TrendingDown, Minus } from "lucide-react";

/**
 * StatCard
 * Props:
 *  - title    : string
 *  - value    : string | number
 *  - subtitle : string (optional)
 *  - icon     : Lucide icon component (optional)
 *  - color    : "blue" | "green" | "yellow" | "red" | "purple" | "indigo"
 *  - trend    : "up" | "down" | "flat" (optional)
 *  - trendText: string (optional, e.g. "+12% hôm nay")
 */

const colorMap = {
  blue:   { bg: "bg-blue-50 dark:bg-blue-950/35",   icon: "bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400",   value: "text-blue-700 dark:text-blue-300"  },
  green:  { bg: "bg-green-50 dark:bg-green-950/35",  icon: "bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400",  value: "text-green-700 dark:text-green-300" },
  yellow: { bg: "bg-yellow-50 dark:bg-yellow-950/30", icon: "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40 dark:text-yellow-400",value: "text-yellow-700 dark:text-yellow-300"},
  red:    { bg: "bg-red-50 dark:bg-red-950/35",    icon: "bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400",    value: "text-red-700 dark:text-red-300"   },
  purple: { bg: "bg-purple-50 dark:bg-purple-950/35", icon: "bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400",value: "text-purple-700 dark:text-purple-300"},
  indigo: { bg: "bg-indigo-50 dark:bg-indigo-950/35", icon: "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400",value: "text-indigo-700 dark:text-indigo-300"},
};

const TrendIcon = ({ trend }) => {
  if (trend === "up")   return <TrendingUp  size={13} className="text-green-500" />;
  if (trend === "down") return <TrendingDown size={13} className="text-red-500"  />;
  return <Minus size={13} className="text-slate-400" />;
};

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "blue",
  trend,
  trendText,
}) => {
  const c = colorMap[color] ?? colorMap.blue;

  return (
    <div className="card animate-fade-in-up flex flex-col gap-3">
      {/* Top row: title + icon */}
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        {Icon && (
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.icon}`}>
            <Icon size={18} />
          </div>
        )}
      </div>

      {/* Value */}
      <p className={`text-2xl font-bold tracking-tight ${c.value}`}>
        {value ?? "—"}
      </p>

      {/* Trend / subtitle */}
      {(trendText || subtitle) && (
        <div className="flex items-center gap-1.5">
          {trend && <TrendIcon trend={trend} />}
          <span className="text-xs text-slate-500 dark:text-slate-400">{trendText ?? subtitle}</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
