import { useEffect, useMemo, useState } from "react";
import vehicleApi from "../api/vehicleApi";
import DataTable from "../components/DataTable";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { Plus, Search } from "lucide-react";

const initialForm = {
  licensePlate: "",
  vehicleTypeId: 1,
  ownerName: "",
  ownerPhone: "",
  isActive: true,
};

const Vehicles = () => {
  const { success, error: toastError } = useToast();
  const [rows, setRows]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(initialForm);
  const [saving, setSaving]       = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null, plate: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await vehicleApi.getAll();
      setRows(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const filtered = useMemo(() => {
    return rows.filter((x) => {
      const okSearch = x.licensePlate?.toLowerCase().includes(search.toLowerCase()) ||
                       x.ownerName?.toLowerCase().includes(search.toLowerCase());
      const okType   = !typeFilter || String(x.vehicleTypeId) === typeFilter;
      return okSearch && okType;
    });
  }, [rows, search, typeFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(initialForm);
    setOpenModal(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      licensePlate:  row.licensePlate  || "",
      vehicleTypeId: row.vehicleTypeId || 1,
      ownerName:     row.ownerName     || "",
      ownerPhone:    row.ownerPhone    || "",
      isActive:      row.isActive      ?? true,
    });
    setOpenModal(true);
  };

  const requestDelete = (row) =>
    setConfirmDelete({ open: true, id: row.id, plate: row.licensePlate });

  const confirmDeleteAction = async () => {
    const { id, plate } = confirmDelete;
    setConfirmDelete({ open: false, id: null, plate: "" });
    try {
      await vehicleApi.remove(id);
      success(`Đã xoá xe ${plate}`);
      await loadData();
    } catch {
      toastError("Xoá xe thất bại");
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await vehicleApi.update(editing.id, form);
        success("Cập nhật xe thành công");
      } else {
        await vehicleApi.create(form);
        success("Thêm xe thành công");
      }
      setOpenModal(false);
      setEditing(null);
      setForm(initialForm);
      await loadData();
    } catch {
      toastError("Lưu thông tin xe thất bại");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="page-content">
      <PageHeader
        title="Quản lý xe"
        subtitle={`${filtered.length} / ${rows.length} xe`}
        actions={
          <button className="btn-primary" onClick={openAdd}>
            <Plus size={16} /> Thêm xe
          </button>
        }
      />

      {/* ── Filter bar ───────────────────────────────────────── */}
      <div className="card flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="form-input pl-9"
            placeholder="Tìm biển số, tên chủ xe..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select sm:w-44"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">Tất cả loại xe</option>
          <option value="1">Xe máy</option>
          <option value="2">Ô tô</option>
          <option value="3">Xe đạp</option>
        </select>
      </div>

      {/* ── Table ─────────────────────────────────────────────── */}
      <DataTable
        columns={[
          { key: "licensePlate",   title: "Biển số" },
          { key: "vehicleTypeName",title: "Loại xe" },
          { key: "ownerName",      title: "Chủ xe" },
          { key: "ownerPhone",     title: "Điện thoại" },
          {
            key: "status", title: "Trạng thái", type: "status",
            render: (r) => (r.isActive ? "Active" : "Cancelled"),
          },
          {
            key: "actions", title: "Thao tác", align: "right",
            render: (row) => (
              <div className="flex justify-end gap-2">
                <button className="btn-outline btn-sm" onClick={() => openEdit(row)}>
                  Sửa
                </button>
                <button
                  className="btn btn-sm border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 focus:ring-red-300 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/60"
                  onClick={() => requestDelete(row)}
                >
                  Xoá
                </button>
              </div>
            ),
          },
        ]}
        data={filtered}
        emptyText="Không tìm thấy xe nào"
      />

      {/* ── Add / Edit modal ──────────────────────────────────── */}
      <Modal
        open={openModal}
        title={editing ? "Cập nhật thông tin xe" : "Thêm xe mới"}
        onClose={() => setOpenModal(false)}
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="form-label form-label-required">Biển số xe</label>
              <input
                className="form-input font-mono uppercase"
                placeholder="VD: 51A-12345"
                value={form.licensePlate}
                onChange={(e) => setForm({ ...form, licensePlate: e.target.value.toUpperCase() })}
                required
              />
            </div>
            <div>
              <label className="form-label form-label-required">Loại xe</label>
              <select
                className="form-select"
                value={form.vehicleTypeId}
                onChange={(e) => setForm({ ...form, vehicleTypeId: Number(e.target.value) })}
              >
                <option value={1}>Xe máy</option>
                <option value={2}>Ô tô</option>
                <option value={3}>Xe đạp</option>
              </select>
            </div>
            <div>
              <label className="form-label form-label-required">Tên chủ xe</label>
              <input
                className="form-input"
                placeholder="Họ và tên"
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-label form-label-required">Số điện thoại</label>
              <input
                className="form-input"
                placeholder="0xxxxxxxxx"
                value={form.ownerPhone}
                onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="form-label">Trạng thái</label>
              <select
                className="form-select"
                value={String(form.isActive)}
                onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}
              >
                <option value="true">Hoạt động</option>
                <option value="false">Không hoạt động</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
            <button type="button" className="btn-outline" onClick={() => setOpenModal(false)}>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Đang lưu...
                </span>
              ) : editing ? "Lưu thay đổi" : "Tạo xe mới"}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Delete confirm ────────────────────────────────────── */}
      <ConfirmDialog
        open={confirmDelete.open}
        variant="danger"
        title="Xoá xe"
        message={`Bạn có chắc muốn xoá xe ${confirmDelete.plate}? Hành động này không thể hoàn tác.`}
        confirmText="Xoá xe"
        onConfirm={confirmDeleteAction}
        onCancel={() => setConfirmDelete({ open: false, id: null, plate: "" })}
      />
    </div>
  );
};

export default Vehicles;
