using ClosedXML.Excel;
using ParkingManagement.Application.Interfaces;

namespace ParkingManagement.API.Services;

/// <summary>
/// Builds .xlsx for admin report download (Vietnamese column headers).
/// </summary>
public class ReportExcelExportService
{
    private readonly IReportService _reportService;

    public ReportExcelExportService(IReportService reportService)
    {
        _reportService = reportService;
    }

    public async Task<(byte[] Content, string FileName)> BuildAsync(string? tab, DateTime? from, DateTime? to)
    {
        var fromUtc = from ?? DateTime.UtcNow.AddDays(-30);
        var toUtc = to ?? DateTime.UtcNow;
        var key = (tab ?? "revenue").Trim().ToLowerInvariant();

        using var workbook = new XLWorkbook();

        switch (key)
        {
            case "revenue":
                await AddRevenueSheetAsync(workbook, fromUtc, toUtc);
                break;
            case "visitors":
                await AddVisitorsSheetAsync(workbook, fromUtc, toUtc);
                break;
            case "vehicles":
            case "tickets":
                await AddVehicleStatsSheetAsync(workbook, key);
                break;
            default:
                await AddRevenueSheetAsync(workbook, fromUtc, toUtc);
                key = "revenue";
                break;
        }

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        var safe = string.Join("_", key.Split(Path.GetInvalidFileNameChars()));
        var fileName = $"bao_cao_{safe}_{DateTime.UtcNow:yyyyMMdd_HHmmss}.xlsx";
        return (stream.ToArray(), fileName);
    }

    private static void StyleHeader(IXLWorksheet ws, int lastCol)
    {
        var header = ws.Range(1, 1, 1, lastCol);
        header.Style.Font.Bold = true;
        header.Style.Fill.BackgroundColor = XLColor.LightGray;
    }

    private async Task AddRevenueSheetAsync(XLWorkbook wb, DateTime fromUtc, DateTime toUtc)
    {
        var ws = wb.Worksheets.Add("Doanh thu");
        ws.Cell(1, 1).Value = "Ngày";
        ws.Cell(1, 2).Value = "Doanh thu (VND)";
        ws.Cell(1, 3).Value = "Số vé";
        StyleHeader(ws, 3);

        var rows = await _reportService.GetRevenueReportAsync(fromUtc, toUtc);
        var r = 2;
        foreach (var x in rows)
        {
            ws.Cell(r, 1).Value = x.Date;
            ws.Cell(r, 1).Style.DateFormat.Format = "yyyy-mm-dd";
            ws.Cell(r, 2).Value = x.TotalRevenue;
            ws.Cell(r, 3).Value = x.TotalTickets;
            r++;
        }

        ws.Columns().AdjustToContents();
    }

    private async Task AddVisitorsSheetAsync(XLWorkbook wb, DateTime fromUtc, DateTime toUtc)
    {
        var ws = wb.Worksheets.Add("Khach");
        ws.Cell(1, 1).Value = "Ngày";
        ws.Cell(1, 2).Value = "Tổng lượt vào";
        ws.Cell(1, 3).Value = "Đang trong khu (snapshot)";
        StyleHeader(ws, 3);

        var rows = await _reportService.GetVisitorStatsAsync(fromUtc, toUtc);
        var r = 2;
        foreach (var x in rows)
        {
            ws.Cell(r, 1).Value = x.Date;
            ws.Cell(r, 1).Style.DateFormat.Format = "yyyy-mm-dd";
            ws.Cell(r, 2).Value = x.TotalVisitors;
            ws.Cell(r, 3).Value = x.CurrentlyInside;
            r++;
        }

        ws.Columns().AdjustToContents();
    }

    private async Task AddVehicleStatsSheetAsync(XLWorkbook wb, string tabKey)
    {
        var name = tabKey == "tickets" ? "Lich_su_ve" : "Luot_xe";
        var ws = wb.Worksheets.Add(name);
        ws.Cell(1, 1).Value = "Loại xe";
        ws.Cell(1, 2).Value = "Danh mục";
        ws.Cell(1, 3).Value = "Tổng lượt vé";
        ws.Cell(1, 4).Value = "Đang trong bãi";
        ws.Cell(1, 5).Value = "Doanh thu (VND)";
        StyleHeader(ws, 5);

        var rows = await _reportService.GetVehicleStatsAsync();
        var r = 2;
        foreach (var x in rows)
        {
            ws.Cell(r, 1).Value = x.VehicleType;
            ws.Cell(r, 2).Value = x.Category;
            ws.Cell(r, 3).Value = x.TotalCount;
            ws.Cell(r, 4).Value = x.ActiveCount;
            ws.Cell(r, 5).Value = x.TotalRevenue;
            r++;
        }

        ws.Columns().AdjustToContents();
    }
}
