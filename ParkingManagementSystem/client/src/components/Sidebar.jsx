import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Car,
  LogIn,
  LogOut,
  ParkingCircle,
  Users,
  Tag,
  CreditCard,
  BarChart2,
  UserCog,
  ChevronLeft,
  ChevronRight,
  ScrollText,
} from "lucide-react";
import BrandLogo from "./BrandLogo";
import { APP_NAME, APP_TAGLINE } from "../brand";

/* ── Menu definition with icons & group labels ─────────────── */
const menuGroups = [
  {
    group: "Tổng quan",
    roles: ["Admin", "Staff"],
    items: [
      { to: "/dashboard",       label: "Tổng quan",         icon: LayoutDashboard, roles: ["Admin", "Staff"] },
    ],
  },
  {
    group: "Vận hành",
    roles: ["Admin", "Staff"],
    items: [
      { to: "/parking/check-in",  label: "Xe vào",          icon: LogIn,           roles: ["Admin", "Staff"] },
      { to: "/parking/check-out", label: "Xe ra",           icon: LogOut,          roles: ["Admin", "Staff"] },
      { to: "/parking/active",    label: "Xe đang gửi",     icon: ParkingCircle,   roles: ["Admin", "Staff"] },
      { to: "/visitors",          label: "Người ra vào",    icon: Users,           roles: ["Admin", "Staff"] },
      { to: "/parking/regulations", label: "Quy định bãi xe", icon: ScrollText,   roles: ["Admin", "Staff"] },
    ],
  },
  {
    group: "Quản lý",
    roles: ["Admin"],
    items: [
      { to: "/vehicles",    label: "Quản lý xe",        icon: Car,         roles: ["Admin"] },
      { to: "/price-rules", label: "Bảng giá",          icon: Tag,         roles: ["Admin"] },
      { to: "/payments",    label: "Lịch sử thanh toán",icon: CreditCard,  roles: ["Admin"] },
      { to: "/reports",     label: "Báo cáo",           icon: BarChart2,   roles: ["Admin"] },
      { to: "/users",       label: "Tài khoản",         icon: UserCog,     roles: ["Admin"] },
    ],
  },
];

/* ── Sidebar component ────────────────────────────────────── */
const Sidebar = ({ open, collapsed, onClose, onToggleCollapse }) => {
  const { user } = useAuth();
  const userRole = user?.role || "Staff";

  // Filter groups & items by role
  const visibleGroups = menuGroups
    .filter((g) => g.roles.includes(userRole))
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => i.roles.includes(userRole)),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      {/* ── Mobile backdrop ────────────────────────────────── */}
      <div
        className={`fixed inset-0 z-30 bg-black/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden
          ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />

      {/* ── Sidebar panel ──────────────────────────────────── */}
      <aside
        className={`
          fixed left-0 top-0 z-40 flex h-screen flex-col bg-slate-900 text-slate-100 dark:bg-slate-950
          transition-all duration-300 ease-in-out
          lg:static lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
          ${collapsed ? "w-[72px]" : "w-[260px]"}
        `}
      >
        {/* ── Logo / Brand header ──────────────────────────── */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-700/60 px-4">
          <div className={`flex items-center gap-2.5 overflow-hidden transition-all duration-300 ${collapsed ? "w-0 opacity-0" : "w-full opacity-100"}`}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/10 ring-1 ring-white/20">
              <BrandLogo className="h-9 w-9 rounded-lg" decorative />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{APP_NAME}</p>
              <p className="truncate text-[10px] text-slate-400">{APP_TAGLINE}</p>
            </div>
          </div>

          {/* Collapsed: show only logo */}
          {collapsed && (
            <div className="mx-auto flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-white/10 ring-1 ring-white/20">
              <BrandLogo className="h-9 w-9 rounded-lg" decorative />
            </div>
          )}
        </div>

        {/* ── Navigation ───────────────────────────────────── */}
        <nav className="flex-1 overflow-y-auto py-4 px-2">
          {visibleGroups.map((group) => (
            <div key={group.group} className="mb-4">
              {/* Group label — hidden when collapsed */}
              {!collapsed && (
                <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  {group.group}
                </p>
              )}

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onClose}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150
                        ${isActive
                          ? "bg-brand-600 text-white shadow-sm"
                          : "text-slate-400 hover:bg-slate-800 hover:text-white"
                        }
                        ${collapsed ? "justify-center" : ""}`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={18}
                            className={`shrink-0 transition-colors ${isActive ? "text-white" : "text-slate-400 group-hover:text-white"}`}
                          />
                          {!collapsed && (
                            <span className="truncate">{item.label}</span>
                          )}
                          {/* Active indicator dot when collapsed */}
                          {collapsed && isActive && (
                            <span className="absolute right-1.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-white" />
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* ── Collapse toggle (desktop only) ───────────────── */}
        <div className="hidden shrink-0 border-t border-slate-700/60 p-2 lg:block">
          <button
            onClick={onToggleCollapse}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            {collapsed
              ? <ChevronRight size={16} />
              : <><ChevronLeft size={16} /><span>Thu gọn</span></>
            }
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
