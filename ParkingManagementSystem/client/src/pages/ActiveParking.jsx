import { useEffect, useState } from "react";
import parkingApi from "../api/parkingApi";
import DataTable from "../components/DataTable";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { formatDateTime } from "../utils/formatDateTime";
import { formatParkingDurationVi } from "../utils/parkingEstimate";
import { RefreshCw, LogOut } from "lucide-react";

const ActiveParking = () => {
  const { success, error: toastError } = useToast();
  const [rows, setRows]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [confirm, setConfirm]   = useState({ open: false, row: null });

  const loadData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await parkingApi.getActive();
      setRows(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const requestCheckout = (row) => setConfirm({ open: true, row });

  const confirmCheckout = async () => {
    const row = confirm.row;
    setConfirm({ open: false, row: null });
    try {
      await parkingApi.checkOut({ ticketId: row.id });
      success(`Xe ${row.licensePlate} đã ra khỏi bãi!`);
      await loadData(true);
    } catch (err) {
      toastError(err.response?.data?.message || "Check-out thất bại");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="page-content">
      <PageHeader
        title="Xe đang gửi"
        subtitle="Danh sách xe hiện đang có mặt trong bãi"
        actions={
          <>
            <span className="badge-active text-sm px-3 py-1">{rows.length} xe</span>
            <button
              className="btn-outline btn-sm"
              onClick={() => loadData(true)}
              disabled={refreshing}
            >
              <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
              {refreshing ? "Đang tải..." : "Làm mới"}
            </button>
          </>
        }
      />

      <DataTable
        loading={refreshing}
        columns={[
          { key: "ticketCode",     title: "Mã vé" },
          { key: "licensePlate",   title: "Biển số" },
          { key: "vehicleTypeName",title: "Loại xe" },
          {
            key: "checkInTime",
            title: "Giờ vào",
            render: (r) => formatDateTime(r.checkInTime),
          },
          {
            key: "durationLive",
            title: "Đã gửi",
            render: (r) => formatParkingDurationVi(r.checkInTime),
          },
          { key: "status",         title: "Trạng thái", type: "status" },
          {
            key: "actions",
            title: "Thao tác",
            align: "right",
            render: (r) => (
              <button
                className="btn btn-sm bg-green-500 text-white hover:bg-green-600 focus:ring-green-400"
                onClick={() => requestCheckout(r)}
              >
                <LogOut size={13} />
                Check-out
              </button>
            ),
          },
        ]}
        data={rows}
        emptyText="Bãi xe đang trống"
      />

      <ConfirmDialog
        open={confirm.open}
        variant="warning"
        title="Xác nhận cho xe ra"
        message={`Xe ${confirm.row?.licensePlate} — Đã gửi: ${confirm.row ? formatParkingDurationVi(confirm.row.checkInTime) : ""}`}
        confirmText="Xác nhận"
        onConfirm={confirmCheckout}
        onCancel={() => setConfirm({ open: false, row: null })}
      />
    </div>
  );
};

export default ActiveParking;
