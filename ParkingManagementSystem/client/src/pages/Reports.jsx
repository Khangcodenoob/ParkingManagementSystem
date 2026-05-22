import { useState } from "react";
import reportApi, { downloadReportExcel } from "../api/reportApi";
import DataTable from "../components/DataTable";
import PageHeader from "../components/PageHeader";
import { useToast } from "../context/ToastContext";
import { Filter, Download, FileText, BarChart2, Car, Users } from "lucide-react";

const tabs = [
  { key: "revenue",  label: "Doanh thu",     icon: BarChart2  },
  { key: "vehicles", label: "Lượt xe",        icon: Car        },
  { key: "visitors", label: "Người ra vào",   icon: Users      },
  { key: "tickets",  label: "Lịch sử vé",     icon: FileText   },
];

const Reports = () => {
  const { error: toastError, success: toastSuccess } = useToast();
  const [activeTab, setActiveTab] = useState("revenue");
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [filters, setFilters] = useState({
    fromDate: "", toDate: "", vehicleType: "", staff: "",
  });

  const fetchData = async () => {
    setLoading(true);
    setRows([]);
    try {
      let data = [];
      if (activeTab === "revenue") data = await reportApi.getRevenue(filters);
      if (activeTab === "vehicles" || activeTab === "tickets") data = await reportApi.getVehicles(filters);
      if (activeTab === "visitors") data = await reportApi.getVisitors(filters);
      setRows(Array.isArray(data) ? data : [data].filter(Boolean));
    } catch {
      toastError("Không thể tải dữ liệu báo cáo");
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = async () => {
    setExporting(true);
    try {
      const from = filters.fromDate
        ? new Date(`${filters.fromDate}T00:00:00`).toISOString()
        : undefined;
      const to = filters.toDate
        ? new Date(`${filters.toDate}T23:59:59.999`).toISOString()
        : undefined;
      await downloadReportExcel({ tab: activeTab, from, to });
      toastSuccess("Đã tải file Excel");
    } catch {
      toastError("Không xuất được Excel. Chỉ Admin mới dùng được chức năng này.");
    } finally {
      setExporting(false);
    }
  };

  /* Auto-build columns from first row keys */
  const columns = rows[0]
    ? Object.keys(rows[0])
        .slice(0, 8)
        .map((k) => ({ key: k, title: k }))
    : [{ key: "empty", title: "Chưa có dữ liệu" }];

  return (
    <div className="page-content">
      <PageHeader
        title="Báo cáo hệ thống"
        subtitle="Xem thống kê doanh thu, lượt xe và khách ra vào"
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              className="btn-outline btn-sm"
              disabled={exporting}
              onClick={exportExcel}
            >
              <Download size={14} /> {exporting ? "Đang xuất…" : "Xuất Excel"}
            </button>
            <button
              type="button"
              className="btn-outline btn-sm opacity-50 cursor-not-allowed"
              disabled
              title="Chưa hỗ trợ"
            >
              <FileText size={14} /> Xuất PDF
            </button>
          </div>
        }
      />

      {/* ── Filter card ─────────────────────────────────────── */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <Filter size={15} className="text-slate-500 dark:text-slate-400" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Bộ lọc</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="form-label">Từ ngày</label>
            <input
              type="date"
              className="form-input"
              value={filters.fromDate}
              onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })}
            />
          </div>
          <div>
            <label className="form-label">Đến ngày</label>
            <input
              type="date"
              className="form-input"
              value={filters.toDate}
              onChange={(e) => setFilters({ ...filters, toDate: e.target.value })}
            />
          </div>
          <div>
            <label className="form-label">Loại xe</label>
            <select
              className="form-select"
              value={filters.vehicleType}
              onChange={(e) => setFilters({ ...filters, vehicleType: e.target.value })}
            >
              <option value="">Tất cả</option>
              <option value="1">Xe máy</option>
              <option value="2">Ô tô</option>
              <option value="3">Xe đạp</option>
            </select>
          </div>
          <div>
            <label className="form-label">Nhân viên</label>
            <input
              className="form-input"
              placeholder="Tên nhân viên..."
              value={filters.staff}
              onChange={(e) => setFilters({ ...filters, staff: e.target.value })}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button className="btn-primary" onClick={fetchData} disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Đang lọc...
              </span>
            ) : (
              <><Filter size={15} /> Lọc dữ liệu</>
            )}
          </button>
        </div>
      </div>

      {/* ── Tab buttons ─────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setRows([]); }}
              className={`btn ${
                active
                  ? "btn-primary"
                  : "btn-outline"
              }`}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── Data table ──────────────────────────────────────── */}
      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        emptyText="Chọn bộ lọc và bấm 'Lọc dữ liệu' để xem báo cáo"
      />
    </div>
  );
};

export default Reports;
