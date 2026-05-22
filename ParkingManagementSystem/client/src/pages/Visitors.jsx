import { useEffect, useState } from "react";
import visitorApi from "../api/visitorApi";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";
import { useToast } from "../context/ToastContext";
import { formatDateTime } from "../utils/formatDateTime";
import { UserPlus, LogOut } from "lucide-react";

const initialForm = {
  fullName: "",
  phoneNumber: "",
  idCardNumber: "",
  purpose: "",
  areaOrHost: "",
};

const Visitors = () => {
  const { success, error: toastError } = useToast();
  const [rows, setRows]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [form, setForm]         = useState(initialForm);
  const [saving, setSaving]     = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await visitorApi.getHistory();
      setRows(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const createCheckIn = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await visitorApi.checkIn(form);
      success(`Check-in thành công cho ${form.fullName}`);
      setOpenModal(false);
      setForm(initialForm);
      await loadData();
    } catch {
      toastError("Check-in khách thất bại");
    } finally {
      setSaving(false);
    }
  };

  const checkOut = async (row) => {
    try {
      await visitorApi.checkOut({ visitorId: row.id });
      success(`${row.fullName} đã ra khỏi khu vực`);
      await loadData();
    } catch {
      toastError("Check-out thất bại");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="page-content">
      <PageHeader
        title="Người ra vào"
        subtitle="Quản lý khách thăm quan và người vào khu vực"
        actions={
          <button className="btn-primary" onClick={() => setOpenModal(true)}>
            <UserPlus size={16} />
            Check-in khách
          </button>
        }
      />

      <DataTable
        columns={[
          { key: "fullName",     title: "Họ tên" },
          { key: "phoneNumber",  title: "Điện thoại" },
          { key: "idCardNumber", title: "CCCD/CMND" },
          { key: "purpose",      title: "Mục đích" },
          {
            key: "checkInTime",
            title: "Giờ vào",
            render: (r) => formatDateTime(r.checkInTime),
          },
          {
            key: "checkOutTime",
            title: "Giờ ra",
            render: (r) => formatDateTime(r.checkOutTime),
          },
          { key: "status", title: "Trạng thái", type: "status" },
          {
            key: "actions",
            title: "Thao tác",
            align: "right",
            render: (r) => {
              const alreadyOut = String(r.status).toLowerCase().includes("da");
              return (
                <button
                  className={`btn btn-sm ${
                    alreadyOut
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-green-50 text-green-700 hover:bg-green-100 border border-green-200"
                  }`}
                  disabled={alreadyOut}
                  onClick={() => !alreadyOut && checkOut(r)}
                >
                  <LogOut size={13} />
                  Check-out
                </button>
              );
            },
          },
        ]}
        data={rows}
        emptyText="Chưa có lịch sử khách ra vào"
      />

      {/* ── Check-in modal ───────────────────────────────────── */}
      <Modal
        open={openModal}
        title="Check-in khách mới"
        onClose={() => setOpenModal(false)}
      >
        <form onSubmit={createCheckIn} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="form-label form-label-required">Họ tên</label>
              <input
                className="form-input"
                placeholder="Nguyễn Văn A"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-label form-label-required">Số điện thoại</label>
              <input
                className="form-input"
                placeholder="0xxxxxxxxx"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-label form-label-required">CCCD / CMND</label>
              <input
                className="form-input font-mono"
                placeholder="Số CCCD / CMND"
                value={form.idCardNumber}
                onChange={(e) => setForm({ ...form, idCardNumber: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-label">Người / Khu vực cần gặp</label>
              <input
                className="form-input"
                placeholder="Tên người hoặc phòng ban"
                value={form.areaOrHost}
                onChange={(e) => setForm({ ...form, areaOrHost: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="form-label form-label-required">Mục đích vào</label>
              <textarea
                className="form-input min-h-[80px] resize-none"
                placeholder="Mô tả lý do / mục đích vào khu vực..."
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button type="button" className="btn-outline" onClick={() => setOpenModal(false)}>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Đang xử lý...
                </span>
              ) : (
                <><UserPlus size={15} /> Xác nhận check-in</>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Visitors;
