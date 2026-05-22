using ParkingManagement.Application.DTOs.Alert;

namespace ParkingManagement.Application.Interfaces
{
    public interface IOperationalAlertService
    {
        Task<IReadOnlyList<OperationalAlertDto>> GetAlertsAsync(CancellationToken cancellationToken = default);
    }
}
