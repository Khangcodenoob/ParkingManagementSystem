import { Outlet } from "react-router-dom";
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

const DashboardLayout = () => {
  // Controls mobile drawer open/close + desktop collapse
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-slate-950">

      {/* ── Sidebar ──────────────────────────────────────────── */}
      <Sidebar
        open={sidebarOpen}
        collapsed={collapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />

      {/* ── Main area (navbar + scrollable content) ──────────── */}
      <div className="flex flex-1 flex-col overflow-hidden">

        {/* Sticky top navbar */}
        <Navbar
          onToggleSidebar={() => setSidebarOpen(true)}
          sidebarCollapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
        />

        {/* Scrollable page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default DashboardLayout;
