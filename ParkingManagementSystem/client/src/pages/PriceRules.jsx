import { useEffect, useState } from "react";
import priceRuleApi from "../api/priceRuleApi";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { formatCurrency } from "../utils/formatCurrency";
import { Plus } from "lucide-react";

const initialForm = {
  vehicleTypeId: 1,
  pricingType: "PerEntry",
  price: 0,
  isActive: true,
  note: "",
  name: "",
};

const PriceRules = () => {
  const { success, error: toastError } = useToast();
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState(initialForm);
  const [saving, setSaving]   = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null, name: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await priceRuleApi.getAll();
      setRows(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(initialForm);
    setOpenModal(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({ ...r });
    setOpenModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await priceRuleApi.update(editing.id, form);
        success("Cập nhật quy tắc giá thành công");
      } else {
        await priceRuleApi.create(form);
        success("Thêm quy tắc giá thành công");
      }
      setOpenModal(false);
      setEditing(null);
      setForm(initialForm);
      await loadData();
    } catch {
      toastError("Lưu quy tắc giá thất bại");
    } finally {
      setSaving(false);
    }
  };

  const requestDelete = (r) =>
    setConfirmDelete({ open: true, id: r.id, name: r.name || r.vehicleTypeName || "" });

  const confirmDeleteAction = async () => {
    const { id, name } = confirmDelete;
    setConfirmDelete({ open: false, id: null, name: "" });
    try {
      await priceRuleApi.remove(id);
      success(`Đã xoá quy tắc "${name}"`);
      await loadData();
    } catch {
      toastError("Xoá thất bại");
    }
  };

  const pricingTypeLabel = { PerEntry: "Theo lượt", PerHour: "Theo giờ", PerDay: "Theo ngày" };

  if (loading) return <Loading />;

  return (
    <div className="page-content">
      <PageHeader
        title="Bảng giá"
        subtitle={`${rows.length} quy tắc giá`}
        actions={
          <button className="btn-primary" onClick={openAdd}>
            <Plus size={16} /> Thêm quy tắc
          </button>
        }
      />

      <DataTable
        columns={[
          { key: "name",            title: "Tên quy tắc" },
          { key: "vehicleTypeName", title: "Loại xe" },
          {
            key: "pricingType",
            title: "Kiểu tính",
            render: (r) => (
              <span className="badge-pending">
                {pricingTypeLabel[r.pricingType] || r.pricingType}
              </span>
            ),
          },
          {
            key: "price",
            title: "Giá tiền",
            render: (r) => (
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {formatCurrency(r.price)}
              </span>
            ),
          },
          {
            key: "status", title: "Trạng thái", type: "status",
            render: (r) => (r.isActive ? "Active" : "Cancelled"),
          },
          { key: "note", title: "Ghi chú" },
          {
            key: "actions", title: "Thao tác", align: "right",
            render: (r) => (
              <div className="flex justify-end gap-2">
                <button className="btn-outline btn-sm" onClick={() => openEdit(r)}>
                  Sửa
                </button>
                <button
                  className="btn btn-sm border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/60"
                  onClick={() => requestDelete(r)}
                >
                  Xoá
                </button>
              </div>
            ),
          },
        ]}
        data={rows}
        emptyText="Chưa có quy tắc giá nào"
      />

      {/* ── Modal ─────────────────────────────────────────────── */}
      <Modal
        open={openModal}
        title={editing ? "Sửa quy tắc giá" : "Thêm quy tắc giá"}
        onClose={() => setOpenModal(false)}
      >
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="form-label form-label-required">Tên quy tắc</label>
            <input
              className="form-input"
              placeholder="VD: Xe máy - theo lượt"
              value={form.name || ""}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="form-label form-label-required">Loại xe</label>
              <select
                className="form-select"
                value={form.vehicleTypeId || 1}
                onChange={(e) => setForm({ ...form, vehicleTypeId: Number(e.target.value) })}
              >
                <option value={1}>Xe máy</option>
                <option value={2}>Ô tô</option>
                <option value={3}>Xe đạp</option>
              </select>
            </div>
            <div>
              <label className="form-label form-label-required">Kiểu tính phí</label>
              <select
                className="form-select"
                value={form.pricingType || "PerEntry"}
                onChange={(e) => setForm({ ...form, pricingType: e.target.value })}
              >
                <option value="PerEntry">Theo lượt</option>
                <option value="PerHour">Theo giờ</option>
                <option value="PerDay">Theo ngày</option>
              </select>
            </div>
            <div>
              <label className="form-label form-label-required">Giá tiền (VNĐ)</label>
              <input
                type="number"
                className="form-input"
                placeholder="0"
                min={0}
                value={form.price || 0}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="form-label">Trạng thái</label>
              <select
                className="form-select"
                value={String(form.isActive)}
                onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}
              >
                <option value="true">Đang áp dụng</option>
                <option value="false">Tạm dừng</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Ghi chú</label>
            <textarea
              className="form-input min-h-[72px] resize-none"
              placeholder="Ghi chú thêm (nếu có)..."
              value={form.note || ""}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button type="button" className="btn-outline" onClick={() => setOpenModal(false)}>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Đang lưu...
                </span>
              ) : "Lưu"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDelete.open}
        variant="danger"
        title="Xoá quy tắc giá"
        message={`Xoá quy tắc "${confirmDelete.name}"? Hành động này không thể hoàn tác.`}
        confirmText="Xoá"
        onConfirm={confirmDeleteAction}
        onCancel={() => setConfirmDelete({ open: false, id: null, name: "" })}
      />
    </div>
  );
};

export default PriceRules;
