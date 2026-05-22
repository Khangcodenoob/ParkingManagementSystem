using Microsoft.Extensions.Configuration;
using ParkingManagement.Application.DTOs.Alert;
using ParkingManagement.Application.Interfaces;
using ParkingManagement.Domain.Entities;
using ParkingManagement.Domain.Enums;
using ParkingManagement.Domain.Interfaces;

namespace ParkingManagement.Application.Services
{
    /// <summary>
    /// Builds operational alerts from current DB state (long-stay vehicles, long inside visitors).
    /// </summary>
    public class OperationalAlertService : IOperationalAlertService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly double _longStayHours;
        private readonly double _visitorInsideHours;

        public OperationalAlertService(IUnitOfWork unitOfWork, IConfiguration configuration)
        {
            _unitOfWork = unitOfWork;
            var section = configuration.GetSection("OperationalAlerts");
            _longStayHours = double.TryParse(
                section["LongStayHours"],
                System.Globalization.NumberStyles.Float,
                System.Globalization.CultureInfo.InvariantCulture,
                out var lh) ? lh : 12d;
            _visitorInsideHours = double.TryParse(
                section["VisitorInsideHours"],
                System.Globalization.NumberStyles.Float,
                System.Globalization.CultureInfo.InvariantCulture,
                out var vh) ? vh : 8d;
        }

        public async Task<IReadOnlyList<OperationalAlertDto>> GetAlertsAsync(CancellationToken cancellationToken = default)
        {
            var list = new List<OperationalAlertDto>();
            var now = DateTime.UtcNow;

            var activeTickets = (await _unitOfWork.Repository<ParkingTicket>()
                .FindAsync(t => t.Status == TicketStatus.Active))
                .ToList();

            foreach (var t in activeTickets)
            {
                var hours = (now - t.CheckInTime).TotalHours;
                if (hours < _longStayHours) continue;

                var vehicle = await _unitOfWork.Repository<Vehicle>().GetByIdAsync(t.VehicleId);
                var plate = vehicle?.LicensePlate ?? $"#{t.VehicleId}";
                list.Add(new OperationalAlertDto
                {
                    Id = $"long-stay-{t.Id}",
                    Type = "LongStayVehicle",
                    Severity = hours >= _longStayHours * 2 ? "warning" : "info",
                    Title = "Xe gửi lâu",
                    Message = $"Biển {plate} — vé {t.TicketCode}: đã gửi khoảng {Math.Floor(hours)} giờ.",
                    RoutePath = "/parking/active",
                    TriggeredAt = t.CheckInTime,
                });
            }

            var insideVisitors = (await _unitOfWork.Repository<Visitor>()
                .FindAsync(v => v.Status == VisitorStatus.Inside))
                .ToList();

            foreach (var v in insideVisitors)
            {
                var hours = (now - v.CheckInTime).TotalHours;
                if (hours < _visitorInsideHours) continue;

                list.Add(new OperationalAlertDto
                {
                    Id = $"visitor-inside-{v.Id}",
                    Type = "VisitorInsideLong",
                    Severity = hours >= _visitorInsideHours * 2 ? "warning" : "info",
                    Title = "Khách trong khu lâu",
                    Message = $"{v.FullName} — vào lúc {v.CheckInTime:HH:mm dd/MM} UTC, khoảng {Math.Floor(hours)} giờ.",
                    RoutePath = "/visitors",
                    TriggeredAt = v.CheckInTime,
                });
            }

            return list
                .OrderByDescending(a => a.Severity == "warning")
                .ThenByDescending(a => a.TriggeredAt)
                .ToList();
        }
    }
}
