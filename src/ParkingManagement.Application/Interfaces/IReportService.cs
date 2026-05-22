using ParkingManagement.Application.DTOs.Report;

namespace ParkingManagement.Application.Interfaces
{
    /// <summary>
    /// Service báo cáo thống kê
    /// </summary>
    public interface IReportService
    {
        Task<IEnumerable<RevenueReportResponse>> GetRevenueReportAsync(DateTime from, DateTime to);
        Task<DashboardSummaryResponse> GetDashboardSummaryAsync();
        Task<IEnumerable<VehicleStatsResponse>> GetVehicleStatsAsync();
        Task<IEnumerable<VisitorStatsResponse>> GetVisitorStatsAsync(DateTime from, DateTime to);
    }
}
