import { useCallback, useEffect, useState } from "react";
import authApi from "../api/authApi";
import userApi from "../api/userApi";
import DataTable from "../components/DataTable";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import { useToast } from "../context/ToastContext";
import { UserPlus, ShieldCheck, User } from "lucide-react";

const Users = () => {
  const { success, error: toastError } = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [form, setForm] = useState({
    username: "",
    fullName: "",
    password: "",
    email: "",
    phoneNumber: "",
    roleId: 2,
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await userApi.getAll();
      const mapped = Array.isArray(list)
        ? list.map((u) => ({
            id: u.id,
            username: u.username,
            fullName: u.fullName,
            email: u.email || "—",
            phoneNumber: u.phoneNumber || "—",
            role: u.role,
            roleId: u.roleId,
            isActive: u.isActive,
            status: u.isActive ? "Đang hoạt động" : "Đã vô hiệu",
          }))
        : [];
      setRows(mapped);
    } catch {
      toastError("Không tải được danh sách tài khoản");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [toastError]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const createUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authApi.register(form);
      success(`Tạo tài khoản "${form.username}" thành công`);
      setOpenModal(false);
      setForm({ username: "", fullName: "", password: "", email: "", phoneNumber: "", roleId: 2 });
      await loadUsers();
    } catch {
      toastError("Tạo tài khoản thất bại");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (row) => {
    const next = !row.isActive;
    setBusyId(row.id);
    try {
      await userApi.setActive(row.id, next);
      success(next ? `Đã kích hoạt "${row.username}"` : `Đã vô hiệu hoá "${row.username}"`);
      await loadUsers();
    } catch {
      toastError("Cập nhật trạng thái thất bại");
    } finally {
      setBusyId(null);
    }
  };

  if (loading && rows.length === 0) {
    return (
      <div className="page-content">
        <Loading />
      </div>
    );
  }

  return (
    <div className="page-content">
      <PageHeader
        title="Quản lý tài khoản"
        subtitle={loading ? "Đang tải…" : `${rows.length} tài khoản trong hệ thống`}
        actions={
          <button className="btn-primary" onClick={() => setOpenModal(true)}>
            <UserPlus size={16} /> Thêm tài khoản
          </button>
        }
      />

      <DataTable
        columns={[
          { key: "username", title: "Tên đăng nhập" },
          { key: "fullName", title: "Họ tên" },
          { key: "email", title: "Email" },
          {
            key: "role",
            title: "Vai trò",
            render: (r) => (
              <span
                className={`badge ${
                  r.role === "Admin"
                    ? "bg-purple-100 text-purple-700"
                    : "badge-active"
                }`}
              >
                {r.role === "Admin" ? (
                  <>
                    <ShieldCheck size={11} className="mr-1 inline" />
                    Admin
                  </>
                ) : (
                  <>
                    <User size={11} className="mr-1 inline" />
                    Staff
                  </>
                )}
              </span>
            ),
          },
          {
            key: "status",
            title: "Trạng thái",
            render: (r) => (
              <span className={r.isActive ? "badge-active" : "badge-pending"}>
                {r.status}
              </span>
            ),
          },
          {
            key: "actions",
            title: "Thao tác",
            align: "right",
            render: (r) => (
              <div className="flex justify-end">
                <button
                  type="button"
                  className={
                    r.isActive
                      ? "btn btn-sm border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/60"
                      : "btn-outline btn-sm"
                  }
                  disabled={busyId === r.id}
                  onClick={() => toggleActive(r)}
                >
                  {busyId === r.id
                    ? "…"
                    : r.isActive
                      ? "Vô hiệu hoá"
                      : "Kích hoạt"}
                </button>
              </div>
            ),
          },
        ]}
        data={rows}
        emptyText="Chưa có tài khoản hoặc chưa tải được dữ liệu"
      />

      <Modal open={openModal} title="Tạo tài khoản mới" onClose={() => setOpenModal(false)}>
        <form onSubmit={createUser} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="form-label form-label-required">Tên đăng nhập</label>
              <input
                className="form-input"
                placeholder="username"
                autoComplete="off"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />
            </div>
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
              <label className="form-label">Email</label>
              <input
                type="text"
                className="form-input"
                placeholder="email@example.com (tuỳ chọn)"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Số điện thoại</label>
              <input
                className="form-input"
                placeholder="0xxxxxxxxx (tuỳ chọn)"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label form-label-required">Mật khẩu</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-label form-label-required">Vai trò</label>
              <select
                className="form-select"
                value={form.roleId}
                onChange={(e) => setForm({ ...form, roleId: Number(e.target.value) })}
              >
                <option value={2}>Staff — Nhân viên</option>
                <option value={1}>Admin — Quản trị viên</option>
              </select>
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
                  Đang tạo...
                </span>
              ) : (
                <>
                  <UserPlus size={15} /> Tạo tài khoản
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Users;
