import { useEffect, useState } from "react";
import parkingApi from "../api/parkingApi";
import visitorApi from "../api/visitorApi";
import reportApi from "../api/reportApi";
import StatCard from "../components/StatCard";
import DataTable from "../components/DataTable";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDateTime } from "../utils/formatDateTime";
import {
  Car, TrendingUp, TrendingDown, DollarSign, Users, RefreshCw,
} from "lucide-react";

const Dashboard = () => {
  const [loading, setLoading]           = useState(true);
  const [refreshing, setRefreshing]     = useState(false);
  const [stats, setStats]               = useState({
    totalInParking: 0,
    vehicleInToday: 0,
    vehicleOutToday: 0,
    todayRevenue: 0,
    activeVisitors: 0,
  });
  const [activeParking, setActiveParking]   = useState([]);
  const [recentHistory, setRecentHistory]   = useState([]);

  const loadData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [active, history, visitors, dashboard] = await Promise.allSettled([
        parkingApi.getActive(),
        parkingApi.getHistory({ pageSize: 10 }),
        visitorApi.getAll(),
        reportApi.getDashboard(),
      ]);

      const activeData  = active.status  === "fulfilled" ? active.value  : [];
      const historyData = history.status === "fulfilled" ? history.value : [];
      const visitorData = visitors.status=== "fulfilled" ? visitors.value: [];
      const dashData = dashboard.status === "fulfilled" ? dashboard.value : {};

      setActiveParking(Array.isArray(activeData)  ? activeData.slice(0, 6)  : []);
      setRecentHistory(Array.isArray(historyData) ? historyData.slice(0, 8) : []);

      setStats({
        totalInParking: Array.isArray(activeData) ? activeData.length : 0,
        vehicleInToday:  dashData?.vehicleInToday  ?? 0,
        vehicleOutToday: dashData?.vehicleOutToday ?? 0,
        todayRevenue:    dashData?.todayRevenue    ?? 0,
        activeVisitors:  Array.isArray(visitorData)
          ? visitorData.filter((x) => String(x.status).toLowerCase().includes("dang")).length
          : 0,
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  if (loading) return <Loading />;

  /* Current date display */
  const today = new Date().toLocaleDateString("vi-VN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  return (
    <div className="page-content">
      {/* ── Page header ────────────────────────────────────── */}
      <PageHeader
        title="Tổng quan"
        subtitle={today}
        actions={
          <button
            className="btn-outline btn-sm flex items-center gap-1.5"
            onClick={() => loadData(true)}
            disabled={refreshing}
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Đang tải..." : "Làm mới"}
          </button>
        }
      />

      {/* ── Stat cards ─────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Xe trong bãi"
          value={stats.totalInParking}
          icon={Car}
          color="blue"
          subtitle="Đang đỗ hiện tại"
        />
        <StatCard
          title="Xe vào hôm nay"
          value={stats.vehicleInToday}
          icon={TrendingUp}
          color="green"
          trend="up"
          trendText="Lượt vào trong ngày"
        />
        <StatCard
          title="Xe ra hôm nay"
          value={stats.vehicleOutToday}
          icon={TrendingDown}
          color="indigo"
          trend="down"
          trendText="Lượt ra trong ngày"
        />
        <StatCard
          title="Doanh thu hôm nay"
          value={formatCurrency(stats.todayRevenue)}
          icon={DollarSign}
          color="yellow"
          subtitle="Tổng thu trong ngày"
        />
        <StatCard
          title="Khách trong khu vực"
          value={stats.activeVisitors}
          icon={Users}
          color="purple"
          subtitle="Đang ở trong"
        />
      </div>

      {/* ── Two-column tables ───────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Active parking */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="section-title">Xe đang trong bãi</h3>
            <span className="badge-active">{activeParking.length} xe</span>
          </div>
          <DataTable
            columns={[
              { key: "ticketCode",   title: "Mã vé" },
              { key: "licensePlate", title: "Biển số" },
              {
                key: "checkInTime",
                title: "Giờ vào",
                render: (r) => formatDateTime(r.checkInTime),
              },
            ]}
            data={activeParking}
            emptyText="Bãi xe đang trống"
          />
        </div>

        {/* Recent history */}
        <div className="space-y-3">
          <h3 className="section-title">Lịch sử ra vào gần đây</h3>
          <DataTable
            columns={[
              { key: "ticketCode",   title: "Mã vé" },
              { key: "licensePlate", title: "Biển số" },
              { key: "status",       title: "Trạng thái", type: "status" },
            ]}
            data={recentHistory}
            emptyText="Chưa có lịch sử"
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
