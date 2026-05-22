import { useCallback, useEffect, useState } from "react";
import paymentApi from "../api/paymentApi";
import DataTable from "../components/DataTable";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDateTime } from "../utils/formatDateTime";
import { CreditCard } from "lucide-react";

const paymentMethodLabel = (code) => {
  const c = String(code || "").toLowerCase();
  if (c === "cash") return "Tiền mặt";
  if (c === "card") return "Thẻ";
  if (c === "transfer" || c === "bank") return "Chuyển khoản";
  return code || "—";
};

const Payments = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (fromDate) params.from = new Date(`${fromDate}T00:00:00`).toISOString();
      if (toDate) params.to = new Date(`${toDate}T23:59:59.999`).toISOString();
      const list = await paymentApi.getList(params);
      setRows(Array.isArray(list) ? list : []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const total = rows.reduce((sum, r) => sum + Number(r.amount || 0), 0);

  if (loading) return <Loading />;

  return (
    <div className="page-content">
      <PageHeader
        title="Lịch sử thanh toán"
        subtitle={`${rows.length} giao dịch (theo bảng thanh toán)`}
        actions={
          <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2 dark:border-green-900/50 dark:bg-green-950/35">
            <CreditCard size={16} className="text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium text-green-700 dark:text-green-300">
              Tổng thu: <strong>{formatCurrency(total)}</strong>
            </span>
          </div>
        }
      />

      <div className="card mb-4 space-y-3">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Lọc theo ngày thanh toán (tuỳ chọn)</p>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="form-label">Từ ngày</label>
            <input
              type="date"
              className="form-input"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label">Đến ngày</label>
            <input
              type="date"
              className="form-input"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <button type="button" className="btn-primary btn-sm" onClick={loadData} disabled={loading}>
            Áp dụng
          </button>
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={() => {
              setFromDate("");
              setToDate("");
            }}
          >
            Xoá lọc
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "ticketCode", title: "Mã vé" },
          { key: "licensePlate", title: "Biển số" },
          {
            key: "amount",
            title: "Số tiền",
            render: (r) => (
              <span className="font-semibold text-green-700">{formatCurrency(r.amount)}</span>
            ),
          },
          {
            key: "paymentMethod",
            title: "Phương thức",
            render: (r) => paymentMethodLabel(r.paymentMethod),
          },
          {
            key: "staffName",
            title: "Nhân viên",
            render: (r) => r.staffName || "—",
          },
          {
            key: "paidAt",
            title: "Thời gian",
            render: (r) => formatDateTime(r.paidAt),
          },
        ]}
        data={rows}
        emptyText="Chưa có giao dịch thanh toán nào"
      />
    </div>
  );
};

export default Payments;
