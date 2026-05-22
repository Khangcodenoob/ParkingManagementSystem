namespace ParkingManagement.Application.DTOs.Report
{
    /// <summary>
    /// Báo cáo doanh thu theo ngày
    /// </summary>
    public class RevenueReportResponse
    {
        public DateTime Date { get; set; }
        public decimal TotalRevenue { get; set; }
        public int TotalTickets { get; set; }
        public int MotorcycleCount { get; set; }
        public int CarCount { get; set; }
        public int BicycleCount { get; set; }
    }

    /// <summary>
    /// Thống kê số lượt xe theo loại
    /// </summary>
    public class VehicleStatsResponse
    {
        public string VehicleType { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public int TotalCount { get; set; }
        public int ActiveCount { get; set; }
        public decimal TotalRevenue { get; set; }
    }

    /// <summary>
    /// Thống kê khách ra/vào
    /// </summary>
    public class VisitorStatsResponse
    {
        public DateTime Date { get; set; }
        public int TotalVisitors { get; set; }
        public int CurrentlyInside { get; set; }
    }

    /// <summary>
    /// Snapshot metrics for dashboard (today = calendar day in Vietnam timezone).
    /// </summary>
    public class DashboardSummaryResponse
    {
        public int VehicleInToday { get; set; }
        public int VehicleOutToday { get; set; }
        public decimal TodayRevenue { get; set; }
    }
}
