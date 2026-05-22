using ParkingManagement.Application.DTOs.Report;
using ParkingManagement.Application.Interfaces;
using ParkingManagement.Domain.Entities;
using ParkingManagement.Domain.Enums;
using ParkingManagement.Domain.Interfaces;

namespace ParkingManagement.Application.Services
{
    public class ReportService : IReportService
    {
        private readonly IUnitOfWork _unitOfWork;

        public ReportService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<RevenueReportResponse>> GetRevenueReportAsync(DateTime from, DateTime to)
        {
            var tickets = await _unitOfWork.Repository<ParkingTicket>()
                .FindAsync(t => t.Status == TicketStatus.Completed
                    && t.CheckOutTime >= from && t.CheckOutTime <= to);

            var grouped = tickets
                .GroupBy(t => t.CheckOutTime!.Value.Date)
                .Select(g => new RevenueReportResponse
                {
                    Date = g.Key,
                    TotalRevenue = g.Sum(t => t.Fee ?? 0),
                    TotalTickets = g.Count()
                })
                .OrderBy(r => r.Date)
                .ToList();

            return grouped;
        }

        public async Task<IEnumerable<VehicleStatsResponse>> GetVehicleStatsAsync()
        {
            var vehicleTypes = await _unitOfWork.Repository<VehicleType>().GetAllAsync();
            var tickets = await _unitOfWork.Repository<ParkingTicket>().GetAllAsync();
            var vehicles = await _unitOfWork.Repository<Vehicle>().FindAsync(v => v.IsActive);

            var result = new List<VehicleStatsResponse>();
            foreach (var vt in vehicleTypes)
            {
                var vehicleIds = vehicles.Where(v => v.VehicleTypeId == vt.Id).Select(v => v.Id).ToList();
                var typeTickets = tickets.Where(t => vehicleIds.Contains(t.VehicleId)).ToList();

                result.Add(new VehicleStatsResponse
                {
                    VehicleType = vt.Name,
                    Category = vt.Category.ToString(),
                    TotalCount = typeTickets.Count,
                    ActiveCount = typeTickets.Count(t => t.Status == TicketStatus.Active),
                    TotalRevenue = typeTickets.Sum(t => t.Fee ?? 0)
                });
            }
            return result;
        }

        public async Task<IEnumerable<VisitorStatsResponse>> GetVisitorStatsAsync(DateTime from, DateTime to)
        {
            var visitors = await _unitOfWork.Repository<Visitor>()
                .FindAsync(v => v.CheckInTime >= from && v.CheckInTime <= to);

            var grouped = visitors
                .GroupBy(v => v.CheckInTime.Date)
                .Select(g => new VisitorStatsResponse
                {
                    Date = g.Key,
                    TotalVisitors = g.Count(),
                    CurrentlyInside = g.Count(v => v.Status == VisitorStatus.Inside)
                })
                .OrderBy(r => r.Date)
                .ToList();

            return grouped;
        }

        /// <summary>
        /// Dashboard tiles: use Vietnam local calendar day vs UTC stored times.
        /// </summary>
        public async Task<DashboardSummaryResponse> GetDashboardSummaryAsync()
        {
            var (startUtc, endUtc) = GetVietnamTodayUtcBounds();

            var checkedInToday = await _unitOfWork.Repository<ParkingTicket>()
                .FindAsync(t => t.CheckInTime >= startUtc && t.CheckInTime < endUtc);

            var completedOutToday = await _unitOfWork.Repository<ParkingTicket>()
                .FindAsync(t =>
                    t.Status == TicketStatus.Completed
                    && t.CheckOutTime.HasValue
                    && t.CheckOutTime.Value >= startUtc
                    && t.CheckOutTime.Value < endUtc);

            return new DashboardSummaryResponse
            {
                VehicleInToday = checkedInToday.Count(),
                VehicleOutToday = completedOutToday.Count(),
                TodayRevenue = completedOutToday.Sum(t => t.Fee ?? 0),
            };
        }

        /// <summary>
        /// Today 00:00–24:00 in Vietnam (ICT), expressed as UTC bounds for DB queries.
        /// </summary>
        private static (DateTime StartUtc, DateTime EndUtc) GetVietnamTodayUtcBounds()
        {
            TimeZoneInfo tz;
            try
            {
                tz = TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh");
            }
            catch (TimeZoneNotFoundException)
            {
                tz = TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time");
            }

            var utcNow = DateTime.UtcNow;
            var localNow = TimeZoneInfo.ConvertTimeFromUtc(utcNow, tz);
            var startLocal = localNow.Date;
            var endLocal = startLocal.AddDays(1);
            var startUtc = TimeZoneInfo.ConvertTimeToUtc(startLocal, tz);
            var endUtc = TimeZoneInfo.ConvertTimeToUtc(endLocal, tz);
            return (startUtc, endUtc);
        }
    }
}
