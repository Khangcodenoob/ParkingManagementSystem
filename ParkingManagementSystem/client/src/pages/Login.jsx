import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff, Lock, User } from "lucide-react";
import BrandLogo from "../components/BrandLogo";
import { APP_NAME, APP_TAGLINE } from "../brand";
import { useTheme } from "../context/ThemeContext";
import { Sun, Moon, Monitor } from "lucide-react";

const Login = () => {
  const { preference, setPreference } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, isAuthenticated } = useAuth();
  const [form, setForm]       = useState({ username: "", password: "" });
  const [error, setError]     = useState("");
  const [showPwd, setShowPwd] = useState(false);

  if (isAuthenticated) {
    navigate("/dashboard", { replace: true });
  }

  useEffect(() => {
    document.title = `Đăng nhập | ${APP_NAME}`;
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(form);
      const to = location.state?.from?.pathname || "/dashboard";
      navigate(to, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Đăng nhập thất bại. Kiểm tra lại thông tin.");
    }
  };

  const cycleTheme = () => {
    const order = ["light", "dark", "system"];
    const i = Math.max(0, order.indexOf(preference));
    setPreference(order[(i + 1) % order.length]);
  };

  const ThemeIcon =
    preference === "dark" ? Moon : preference === "light" ? Sun : Monitor;

  return (
    <div className="relative flex min-h-screen">
      <button
        type="button"
        onClick={cycleTheme}
        className="btn-ghost absolute right-4 top-4 z-10 rounded-lg border border-slate-200/80 bg-white/90 px-3 py-2 text-xs font-medium shadow-sm backdrop-blur-sm
                   dark:border-slate-700 dark:bg-slate-900/90"
        title="Chế độ giao diện (Sáng / Tối / Theo hệ thống)"
      >
        <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <ThemeIcon size={16} />
          Giao diện
        </span>
      </button>
      {/* ── Left decorative panel (hidden on mobile) ────────── */}
      <div className="hidden flex-col items-center justify-center bg-gradient-to-br from-brand-700 to-brand-900 p-12 lg:flex lg:w-5/12">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-2xl bg-white/10 p-2 ring-1 ring-white/25 backdrop-blur-sm">
          <BrandLogo className="h-20 w-20 rounded-xl" decorative />
        </div>
        <h1 className="text-center text-3xl font-bold leading-tight text-white">
          {APP_NAME}
        </h1>
        <p className="mt-3 max-w-xs text-center text-sm leading-relaxed text-brand-200">
          {APP_TAGLINE} — theo dõi xe ra vào, thanh toán và báo cáo theo thời gian thực.
        </p>

        {/* Feature list */}
        <ul className="mt-8 space-y-3">
          {["Quản lý xe ra vào", "Theo dõi doanh thu", "Báo cáo thống kê", "Phân quyền Admin / Staff"].map((f) => (
            <li key={f} className="flex items-center gap-2.5 text-sm text-brand-100">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/70" />
              {f}
            </li>
          ))}
        </ul>
      </div>

      {/* ── Right: login form ────────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center bg-gray-50 p-6 dark:bg-slate-950">
        {/* Mobile logo */}
        <div className="mb-8 flex flex-col items-center lg:hidden">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 p-1.5 shadow-md ring-1 ring-brand-500/50">
            <BrandLogo className="h-full w-full rounded-xl" decorative />
          </div>
          <p className="text-center text-lg font-bold text-slate-800 dark:text-slate-100">{APP_NAME}</p>
          <p className="mt-0.5 text-center text-xs text-slate-500 dark:text-slate-400">{APP_TAGLINE}</p>
        </div>

        {/* Card */}
        <div className="w-full max-w-md">
          <div className="card p-8">
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Đăng nhập</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Nhập thông tin tài khoản để truy cập hệ thống
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Username */}
              <div>
                <label className="form-label form-label-required">
                  Tên đăng nhập
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    className="form-input pl-9"
                    placeholder="Nhập tên đăng nhập..."
                    autoComplete="username"
                    autoFocus
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="form-label form-label-required">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPwd ? "text" : "password"}
                    className="form-input pl-9 pr-10"
                    placeholder="Nhập mật khẩu..."
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary btn-lg w-full mt-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Đang xử lý...
                  </span>
                ) : "Đăng nhập"}
              </button>
            </form>
          </div>

          <p className="mt-4 text-center text-xs text-slate-400 dark:text-slate-500">
            © 2026 {APP_NAME} · {APP_TAGLINE}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
