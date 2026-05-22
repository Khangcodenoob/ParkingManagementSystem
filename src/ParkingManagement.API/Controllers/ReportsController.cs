using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ParkingManagement.API.Services;
using ParkingManagement.Application.Interfaces;

namespace ParkingManagement.API.Controllers
{
    /// <summary>
    /// Controller báo cáo thống kê
    /// </summary>
    [ApiController]
    [Route("api/reports")]
    [Authorize]
    public class ReportsController : ControllerBase
    {
        private readonly IReportService _reportService;
        private readonly ReportExcelExportService _excelExport;

        public ReportsController(IReportService reportService, ReportExcelExportService excelExport)
        {
            _reportService = reportService;
            _excelExport = excelExport;
        }

        /// <summary>Tổng quan dashboard: xe vào/ra và doanh thu trong ngày (theo giờ Việt Nam)</summary>
        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboardSummary()
        {
            var summary = await _reportService.GetDashboardSummaryAsync();
            return Ok(new { success = true, data = summary });
        }

        /// <summary>Báo cáo doanh thu theo khoảng thời gian</summary>
        [HttpGet("revenue")]
        public async Task<IActionResult> GetRevenue(
            [FromQuery] DateTime? from,
            [FromQuery] DateTime? to)
        {
            var fromDate = from ?? DateTime.UtcNow.AddDays(-30);
            var toDate = to ?? DateTime.UtcNow;

            var report = await _reportService.GetRevenueReportAsync(fromDate, toDate);
            return Ok(new { success = true, data = report, from = fromDate, to = toDate });
        }

        /// <summary>Thống kê số lượt xe theo loại</summary>
        [HttpGet("vehicles")]
        public async Task<IActionResult> GetVehicleStats()
        {
            var stats = await _reportService.GetVehicleStatsAsync();
            return Ok(new { success = true, data = stats });
        }

        /// <summary>Thống kê khách ra/vào</summary>
        [HttpGet("visitors")]
        public async Task<IActionResult> GetVisitorStats(
            [FromQuery] DateTime? from,
            [FromQuery] DateTime? to)
        {
            var fromDate = from ?? DateTime.UtcNow.AddDays(-30);
            var toDate = to ?? DateTime.UtcNow;

            var stats = await _reportService.GetVisitorStatsAsync(fromDate, toDate);
            return Ok(new { success = true, data = stats, from = fromDate, to = toDate });
        }

        /// <summary>Download current report tab as Excel (Admin).</summary>
        [HttpGet("export/excel")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ExportExcel(
            [FromQuery] DateTime? from,
            [FromQuery] DateTime? to,
            [FromQuery] string tab = "revenue")
        {
            var (content, fileName) = await _excelExport.BuildAsync(tab, from, to);
            return File(
                content,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                fileName);
        }
    }
}
