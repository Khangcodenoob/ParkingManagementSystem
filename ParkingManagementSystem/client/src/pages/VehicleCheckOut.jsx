import { useEffect, useMemo, useRef, useState } from "react";
import parkingApi from "../api/parkingApi";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDateTime } from "../utils/formatDateTime";
import {
  estimateParkingFee,
  formatParkingDurationVi,
} from "../utils/parkingEstimate";
import { useToast } from "../context/ToastContext";
import ConfirmDialog from "../components/ConfirmDialog";
import PageHeader from "../components/PageHeader";
import {
  Search, Car, Hash, Clock, Timer, Banknote, CheckCircle2,
} from "lucide-react";

function normalizeLicensePlate(value) {
  if (!value || typeof value !== "string") return "";
  return value.toUpperCase().replace(/\s/g, "");
}

const VehicleCheckOut = () => {
  const { success, error: toastError } = useToast();
  const inputRef = useRef(null);

  const [query, setQuery]       = useState("");
  const [ticket, setTicket]     = useState(null);
  const [loading, setLoading]   = useState(false);
  const [confirm, setConfirm]   = useState(false);
  const [message, setMessage]   = useState("");
  const [done, setDone]         = useState(false);
  const [tick, setTick]         = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  // Refresh duration / estimated fee while ticket is open (same session).
  useEffect(() => {
    if (!ticket) return undefined;
    const id = setInterval(() => setTick((n) => n + 1), 15000);
    return () => clearInterval(id);
  }, [ticket]);

  const displayFee = useMemo(() => {
    if (!ticket) return 0;
    if (ticket.fee != null && ticket.fee !== undefined) return Number(ticket.fee);
    return estimateParkingFee(
      ticket.checkInTime,
      ticket.priceRuleAmount,
      ticket.pricingType
    );
  }, [ticket, tick]);

  const durationText = useMemo(() => {
    if (!ticket?.checkInTime) return "—";
    return formatParkingDurationVi(ticket.checkInTime);
  }, [ticket, tick]);

  /* Search for active ticket */
  const searchTicket = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setMessage("");
    setTicket(null);
    setDone(false);
    try {
      const active = await parkingApi.getActive();
      const q = query.trim();
      const plateNorm = normalizeLicensePlate(q);
      const found = Array.isArray(active)
        ? active.find(
            (x) =>
              normalizeLicensePlate(x.licensePlate) === plateNorm
              || String(x.ticketCode || "") === q
          )
        : null;
      setTicket(found || null);
      setPaymentMethod("Cash");
      if (!found) setMessage("Không tìm thấy vé đang hoạt động cho biển số / mã vé này.");
    } catch {
      setMessage("Không thể kết nối đến máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  /* Enter key triggers search */
  const onKeyDown = (e) => { if (e.key === "Enter") searchTicket(); };

  /* Confirm checkout */
  const confirmCheckout = async () => {
    setConfirm(false);
    if (!ticket) return;
    try {
      await parkingApi.checkOut({
        ticketId: ticket.id,
      });
      success(`Xe ${ticket.licensePlate} đã ra khỏi bãi thành công!`);
      setDone(true);
      setTicket(null);
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 50);
    } catch (err) {
      toastError(err.response?.data?.message || "Check-out thất bại");
    }
  };

  return (
    <div className="page-content">
      <PageHeader
        title="Xe ra bãi"
        subtitle="Tìm kiếm vé theo biển số hoặc mã vé để check-out"
      />

      {/* ── Search bar ─────────────────────────────────────── */}
      <div className="card">
        <label className="form-label">Biển số xe hoặc mã vé</label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              autoFocus
              className="form-input-lg pl-9 font-mono uppercase tracking-widest"
              placeholder="VD: 51A-12345 hoặc TK-0001"
              value={query}
              onChange={(e) => setQuery(e.target.value.toUpperCase())}
              onKeyDown={onKeyDown}
            />
          </div>
          <button
            className="btn-primary btn-lg px-6 shrink-0"
            onClick={searchTicket}
            disabled={loading || !query.trim()}
          >
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <><Search size={16} /> Tìm vé</>
            )}
          </button>
        </div>

        {/* Not found message */}
        {message && !ticket && (
          <p className="mt-3 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            {message}
          </p>
        )}

        {/* Done message */}
        {done && (
          <div className="mt-3 flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-300">
            <CheckCircle2 size={15} />
            Check-out hoàn tất. Nhập biển số tiếp theo.
          </div>
        )}
      </div>

      {/* ── Ticket info card ────────────────────────────────── */}
      {ticket && (
        <div className="card animate-fade-in-up space-y-5 border-2 border-brand-200 dark:border-brand-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-900/50">
              <Car size={20} className="text-brand-600 dark:text-brand-400" />
            </div>
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-100">Thông tin vé hiện tại</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Kiểm tra và xác nhận xe ra</p>
            </div>
          </div>

          {/* Details grid */}
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden dark:divide-slate-700 dark:border-slate-600 dark:bg-slate-800/50">
            {[
              { icon: Hash,    label: "Mã vé",          value: ticket.ticketCode },
              { icon: Car,     label: "Biển số",         value: ticket.licensePlate },
              { icon: Clock,   label: "Thời gian vào",   value: formatDateTime(ticket.checkInTime) },
              { icon: Timer,   label: "Thời gian gửi",   value: durationText },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 px-4 py-3">
                <Icon size={15} className="text-slate-400 shrink-0 dark:text-slate-500" />
                <span className="text-sm text-slate-500 w-32 dark:text-slate-400">{label}</span>
                <span className="font-medium text-slate-800 dark:text-slate-100">{value}</span>
              </div>
            ))}

            {/* Fee row — highlighted */}
            <div className="flex items-center gap-3 bg-green-50 px-4 py-4 dark:bg-green-950/35">
              <Banknote size={15} className="text-green-600 shrink-0 dark:text-green-400" />
              <span className="text-sm font-medium text-green-700 w-32 dark:text-green-300">Phí tạm tính</span>
              <span className="text-xl font-bold text-green-700 dark:text-green-300">
                {formatCurrency(displayFee)}
              </span>
            </div>
          </div>

          <div>
            <label className="form-label">Phương thức thanh toán</label>
            <select
              className="form-select max-w-md"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="Cash">Tiền mặt</option>
              <option value="Card">Thẻ</option>
              <option value="Transfer">Chuyển khoản</option>
            </select>
          </div>

          {/* Confirm button */}
          <button
            className="btn-success btn-lg w-full"
            onClick={() => setConfirm(true)}
          >
            <CheckCircle2 size={18} />
            Xác nhận xe ra — Thu {formatCurrency(displayFee)}
          </button>
        </div>
      )}

      {/* ── Confirm dialog ──────────────────────────────────── */}
      <ConfirmDialog
        open={confirm}
        variant="warning"
        title="Xác nhận xe ra khỏi bãi"
        message={`Xe ${ticket?.licensePlate} — Phí (tạm tính): ${formatCurrency(ticket ? displayFee : 0)} — ${
          paymentMethod === "Cash"
            ? "Tiền mặt"
            : paymentMethod === "Card"
              ? "Thẻ"
              : "Chuyển khoản"
        }`}
        confirmText="Xác nhận check-out"
        cancelText="Hủy"
        onConfirm={confirmCheckout}
        onCancel={() => setConfirm(false)}
      />
    </div>
  );
};

export default VehicleCheckOut;
