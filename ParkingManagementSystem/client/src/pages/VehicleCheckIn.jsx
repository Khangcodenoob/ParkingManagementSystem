import { useEffect, useMemo, useRef, useState } from "react";
import parkingApi from "../api/parkingApi";
import vehicleApi from "../api/vehicleApi";
import priceRuleApi from "../api/priceRuleApi";
import { formatDateTime } from "../utils/formatDateTime";
import { formatCurrency } from "../utils/formatCurrency";
import { useToast } from "../context/ToastContext";
import PageHeader from "../components/PageHeader";
import {
  Car, Bike, CheckCircle2, RotateCcw, Hash, Clock,
} from "lucide-react";

/* Vehicle type button options */
const vehicleTypes = [
  { id: 1, label: "Xe máy",  icon: Bike, color: "blue"   },
  { id: 2, label: "Ô tô",    icon: Car,  color: "purple" },
  { id: 3, label: "Xe đạp",  icon: Bike, color: "green"  },
];

const INIT = { licensePlate: "", vehicleTypeId: 1, ownerName: "", ownerPhone: "" };

/** Normalize plate for comparison: uppercase, remove spaces (e.g. "60AA - 29070" -> "60AA-29070"). */
function normalizeLicensePlate(value) {
  if (!value || typeof value !== "string") return "";
  return value.toUpperCase().replace(/\s/g, "");
}

/** Active price rule for vehicle type (same logic as check-in submit). */
function pickActiveRuleForVehicleType(rules, vehicleTypeId) {
  const list = Array.isArray(rules) ? rules : [];
  return list.find((r) => r.isActive && r.vehicleTypeId === vehicleTypeId) ?? null;
}

/** Map API pricing type to short Vietnamese label. */
function pricingTypeLabel(pricingType) {
  const s = String(pricingType ?? "").trim();
  const lower = s.toLowerCase();
  if (s === "1" || lower === "perhour") return "Theo giờ";
  if (s === "2" || lower === "perentry") return "Theo lượt";
  return s || "";
}

/** Suffix after amount (hour vs flat entry). */
function pricingAmountSuffix(pricingType) {
  const s = String(pricingType ?? "").trim().toLowerCase();
  if (s === "1" || s === "perhour") return " / giờ";
  if (s === "2" || s === "perentry") return " / lượt";
  return "";
}

const VehicleCheckIn = () => {
  const { success, error: toastError } = useToast();
  const plateRef = useRef(null);

  const [form, setForm]       = useState(INIT);
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [priceRules, setPriceRules] = useState([]);
  const [rulesLoading, setRulesLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setRulesLoading(true);
      try {
        const data = await priceRuleApi.getAll();
        if (!cancelled) setPriceRules(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setPriceRules([]);
      } finally {
        if (!cancelled) setRulesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedPriceRule = useMemo(
    () => pickActiveRuleForVehicleType(priceRules, form.vehicleTypeId),
    [priceRules, form.vehicleTypeId]
  );

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const [vehicles, rules] = await Promise.all([
        vehicleApi.getAll(),
        priceRuleApi.getAll(),
      ]);
      const plateNorm = normalizeLicensePlate(form.licensePlate);
      const list = Array.isArray(vehicles) ? vehicles : [];
      const vehicle = list.find(
        (v) =>
          normalizeLicensePlate(v.licensePlate) === plateNorm &&
          v.vehicleTypeId === form.vehicleTypeId &&
          v.isActive !== false
      );
      if (!vehicle) {
        const msg =
          "Không tìm thấy xe đăng ký với biển số và loại xe này. Kiểm tra lại biển số (đúng từng ký tự) hoặc thêm xe ở Quản lý xe.";
        setError(msg);
        toastError(msg);
        return;
      }
      const ruleList = Array.isArray(rules) ? rules : [];
      const rule = ruleList.find(
        (r) => r.isActive && r.vehicleTypeId === form.vehicleTypeId
      );
      if (!rule) {
        const msg = "Chưa có bảng giá đang áp dụng cho loại xe này.";
        setError(msg);
        toastError(msg);
        return;
      }
      const data = await parkingApi.checkIn({
        vehicleId: vehicle.id,
        priceRuleId: rule.id,
      });
      setResult(data);
      success(`Check-in thành công! Mã vé: ${data.ticketCode}`);
    } catch (err) {
      const msg = err.response?.data?.message || "Check-in thất bại";
      setError(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm(INIT);
    setResult(null);
    setError("");
    setTimeout(() => plateRef.current?.focus(), 50);
  };

  return (
    <div className="page-content">
      <PageHeader
        title="Xe vào bãi"
        subtitle="Nhập thông tin xe để tạo vé gửi xe"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ── Check-in form ──────────────────────────────────── */}
        <form onSubmit={submit} className="card space-y-5">
          <h3 className="section-title">Thông tin xe vào</h3>

          {/* License plate — big and auto-focused */}
          <div>
            <label className="form-label form-label-required">Biển số xe</label>
            <input
              ref={plateRef}
              autoFocus
              className="form-input-lg font-mono text-xl uppercase tracking-widest"
              placeholder="VD: 51A-12345"
              value={form.licensePlate}
              onChange={(e) =>
                setForm({ ...form, licensePlate: e.target.value.toUpperCase() })
              }
              required
            />
          </div>

          {/* Vehicle type — button group */}
          <div>
            <label className="form-label form-label-required">Loại xe</label>
            <div className="grid grid-cols-3 gap-2">
              {vehicleTypes.map((vt) => {
                const Icon = vt.icon;
                const active = form.vehicleTypeId === vt.id;
                return (
                  <button
                    key={vt.id}
                    type="button"
                    onClick={() => setForm({ ...form, vehicleTypeId: vt.id })}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border-2 py-3 text-sm font-medium
                      transition-all duration-150
                      ${active
                        ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-800"
                      }`}
                  >
                    <Icon size={20} />
                    {vt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Default parking fee for selected vehicle type */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 dark:border-slate-600 dark:bg-slate-800/50">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Giá gửi xe áp dụng (theo bảng giá)
            </p>
            {rulesLoading ? (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Đang tải bảng giá...</p>
            ) : selectedPriceRule ? (
              <div className="mt-2 space-y-1">
                <p className="font-semibold text-slate-800 dark:text-slate-100">{selectedPriceRule.name}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="text-slate-500 dark:text-slate-400">
                    {pricingTypeLabel(selectedPriceRule.pricingType)}
                  </span>
                  <span className="mx-2 text-slate-300 dark:text-slate-600">|</span>
                  <span className="font-mono text-base font-semibold text-brand-700 dark:text-brand-400">
                    {formatCurrency(selectedPriceRule.price)}
                    {pricingAmountSuffix(selectedPriceRule.pricingType)}
                  </span>
                </p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-amber-800 dark:text-amber-200">
                Chưa có bảng giá đang áp dụng cho loại xe này. Vui lòng cấu hình ở trang Bảng giá.
              </p>
            )}
          </div>

          {/* Owner info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="form-label">Tên chủ xe</label>
              <input
                className="form-input"
                placeholder="Họ tên chủ xe"
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Số điện thoại</label>
              <input
                className="form-input"
                placeholder="0xxxxxxxxx"
                value={form.ownerPhone}
                onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })}
              />
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="form-error rounded-lg bg-red-50 border border-red-200 px-3 py-2 dark:border-red-900/50 dark:bg-red-950/30">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary btn-lg w-full"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Đang xử lý...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Car size={18} />
                Xác nhận xe vào
              </span>
            )}
          </button>
        </form>

        {/* ── Result card ────────────────────────────────────── */}
        <div>
          {!result ? (
            /* Empty state */
            <div className="card flex h-full flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <Car size={32} className="text-slate-400 dark:text-slate-500" strokeWidth={1.2} />
              </div>
              <p className="font-medium text-slate-500 dark:text-slate-400">Chưa có thông tin vé</p>
              <p className="text-sm text-slate-400 dark:text-slate-500">Điền biển số và bấm xác nhận để tạo vé</p>
            </div>
          ) : (
            /* Success result */
            <div className="card space-y-5 border-2 border-green-200 bg-green-50/40 dark:border-green-800 dark:bg-green-950/25">
              {/* Header */}
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/50">
                  <CheckCircle2 size={22} className="text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-semibold text-green-700 dark:text-green-300">Check-in thành công!</p>
                  <p className="text-xs text-green-600 dark:text-green-400">Vé đã được tạo</p>
                </div>
              </div>

              {/* Ticket details */}
              <div className="divide-y divide-green-100 rounded-xl border border-green-200 bg-white overflow-hidden dark:divide-green-900/50 dark:border-green-800 dark:bg-slate-900">
                {[
                  { icon: Hash,  label: "Mã vé",        value: result.ticketCode   || "—" },
                  { icon: Car,   label: "Biển số",       value: result.licensePlate || "—" },
                  { icon: Clock, label: "Thời gian vào", value: formatDateTime(result.checkInTime) },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 px-4 py-3">
                    <Icon size={16} className="text-slate-400 shrink-0 dark:text-slate-500" />
                    <span className="text-sm text-slate-500 w-28 dark:text-slate-400">{label}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{value}</span>
                  </div>
                ))}
              </div>

              {/* Reset button */}
              <button onClick={reset} className="btn-outline w-full">
                <RotateCcw size={15} />
                Xe tiếp theo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VehicleCheckIn;
