import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Menu, LogOut, Bell, Sun, Moon, Monitor, Check } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { APP_NAME } from "../brand";
import { useTheme } from "../context/ThemeContext";
import alertApi from "../api/alertApi";
import {
  dismissOperationalAlert,
  getDismissedOperationalAlertIds,
} from "../utils/operationalAlertStorage";

/* ── Map route → page title ─────────────────────────────────── */
const pageTitles = {
  "/dashboard": "Tổng quan",
  "/parking/check-in": "Xe vào bãi",
  "/parking/check-out": "Xe ra bãi",
  "/parking/active": "Xe đang gửi",
  "/parking/regulations": "Quy định bãi giữ xe",
  "/visitors": "Người ra vào",
  "/vehicles": "Quản lý xe",
  "/price-rules": "Bảng giá",
  "/payments": "Lịch sử thanh toán",
  "/reports": "Báo cáo",
  "/users": "Quản lý tài khoản",
};

/* ── Get initials from name ─────────────────────────────────── */
const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0].toUpperCase())
    .join("");

/* ── Navbar component ───────────────────────────────────────── */
const themeOptions = [
  { value: "light", label: "Sáng", Icon: Sun },
  { value: "dark", label: "Tối", Icon: Moon },
  { value: "system", label: "Theo hệ thống", Icon: Monitor },
];

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const { preference, setPreference } = useTheme();
  const bellWrapRef = useRef(null);
  const themeRef = useRef(null);

  const [themeOpen, setThemeOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [dismissed, setDismissed] = useState(() => getDismissedOperationalAlertIds());

  const pageTitle = pageTitles[pathname] ?? "Dashboard";
  const displayName = user?.fullName || user?.username || "Người dùng";

  useEffect(() => {
    document.title = `${pageTitle} | ${APP_NAME}`;
  }, [pageTitle]);

  const initials = getInitials(displayName);
  const isAdmin = user?.role === "Admin";

  const loadAlerts = async () => {
    try {
      const data = await alertApi.getOperational();
      setAlerts(Array.isArray(data) ? data : []);
    } catch {
      setAlerts([]);
    }
  };

  useEffect(() => {
    loadAlerts();
    const t = setInterval(loadAlerts, 120000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!alertsOpen) return undefined;
    loadAlerts();
    const onDoc = (e) => {
      if (bellWrapRef.current && !bellWrapRef.current.contains(e.target)) {
        setAlertsOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [alertsOpen]);

  useEffect(() => {
    if (!themeOpen) return undefined;
    const onDoc = (e) => {
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setThemeOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [themeOpen]);

  const visibleAlerts = alerts.filter((a) => a.id && !dismissed.has(String(a.id)));
  const hasUnread = visibleAlerts.length > 0;

  const handleDismiss = (id) => {
    dismissOperationalAlert(id);
    setDismissed(getDismissedOperationalAlertIds());
  };

  return (
    <header
      className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between
                        border-b border-slate-200 bg-white px-4 shadow-nav
                        dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_1px_3px_0_rgb(0_0_0/0.35)]"
    >
      {/* ── Left: hamburger (mobile) + page title ────────── */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="btn-ghost rounded-lg p-2 lg:hidden"
          aria-label="Mở menu"
        >
          <Menu size={20} />
        </button>

        <div>
          <h1 className="text-base font-semibold text-slate-800 dark:text-slate-100">{pageTitle}</h1>
          <p className="hidden text-xs text-slate-400 sm:block dark:text-slate-500">Hệ thống quản lý bãi xe</p>
        </div>
      </div>

      {/* ── Right: notification bell + user info + logout ── */}
      <div className="flex items-center gap-2">
        <div className="relative" ref={themeRef}>
          <button
            type="button"
            className="btn-ghost rounded-lg p-2"
            aria-label="Chế độ giao diện"
            aria-expanded={themeOpen}
            aria-haspopup="menu"
            onClick={() => setThemeOpen((v) => !v)}
          >
            {preference === "dark" ? (
              <Moon size={18} className="text-slate-500 dark:text-slate-400" />
            ) : preference === "light" ? (
              <Sun size={18} className="text-slate-500 dark:text-slate-400" />
            ) : (
              <Monitor size={18} className="text-slate-500 dark:text-slate-400" />
            )}
          </button>

          {themeOpen ? (
            <div
              className="absolute right-0 top-full z-50 mt-1 w-52 rounded-xl border border-slate-200 bg-white py-1 shadow-lg
                         dark:border-slate-700 dark:bg-slate-900"
              role="menu"
            >
              <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Giao diện
              </p>
              {themeOptions.map(({ value, label, Icon }) => {
                const selected = preference === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="menuitem"
                    className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors
                      ${selected
                        ? "bg-brand-50 text-brand-800 dark:bg-brand-950/50 dark:text-brand-200"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                      }`}
                    onClick={() => {
                      setPreference(value);
                      setThemeOpen(false);
                    }}
                  >
                    <Icon size={16} className="shrink-0 opacity-80" />
                    <span className="flex-1">{label}</span>
                    {selected ? <Check size={16} className="shrink-0 text-brand-600 dark:text-brand-400" /> : null}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="relative" ref={bellWrapRef}>
          <button
            type="button"
            className="btn-ghost relative rounded-lg p-2"
            aria-label="Thông báo vận hành"
            aria-expanded={alertsOpen}
            onClick={() => setAlertsOpen((v) => !v)}
          >
            <Bell size={18} className="text-slate-500 dark:text-slate-400" />
            {hasUnread ? (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-600 ring-2 ring-white dark:ring-slate-900" />
            ) : null}
          </button>

          {alertsOpen ? (
            <div
              className="absolute right-0 top-full z-50 mt-1 w-[min(100vw-2rem,22rem)] rounded-xl border border-slate-200 bg-white py-2 shadow-lg
                         dark:border-slate-700 dark:bg-slate-900"
              role="dialog"
              aria-label="Danh sách cảnh báo"
            >
              <div className="border-b border-slate-100 px-3 pb-2 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Cảnh báo vận hành
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                  Theo dữ liệu hiện tại (xe gửi lâu, khách trong khu lâu). Ẩn mục chỉ trên trình duyệt này.
                </p>
              </div>

              <div className="max-h-72 overflow-y-auto">
                {visibleAlerts.length === 0 ? (
                  <p className="px-3 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    Không có cảnh báo nào.
                  </p>
                ) : (
                  visibleAlerts.map((a) => (
                    <div
                      key={a.id}
                      className={`border-b border-slate-50 px-3 py-2.5 last:border-0 dark:border-slate-800 ${
                        a.severity === "warning"
                          ? "bg-amber-50/50 dark:bg-amber-950/25"
                          : ""
                      }`}
                    >
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{a.title}</p>
                      <p className="mt-0.5 text-xs leading-snug text-slate-600 dark:text-slate-300">{a.message}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {a.routePath ? (
                          <Link
                            to={a.routePath}
                            className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
                            onClick={() => setAlertsOpen(false)}
                          >
                            Mở trang
                          </Link>
                        ) : null}
                        <button
                          type="button"
                          className="text-xs text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                          onClick={() => handleDismiss(a.id)}
                        >
                          Ẩn
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mx-1 h-6 w-px bg-slate-200 dark:bg-slate-700" />

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white shadow-sm">
            {initials || "U"}
          </div>

          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium leading-tight text-slate-800 dark:text-slate-100">{displayName}</p>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-medium ${
                isAdmin
                  ? "bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"
                  : "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
              }`}
            >
              {isAdmin ? "Admin" : "Staff"}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            className="btn-ghost ml-1 rounded-lg p-2 text-slate-500 hover:text-red-600"
            title="Đăng xuất"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
