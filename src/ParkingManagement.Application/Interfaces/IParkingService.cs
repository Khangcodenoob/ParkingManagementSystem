using ParkingManagement.Application.DTOs.Parking;

namespace ParkingManagement.Application.Interfaces
{
    /// <summary>
    /// Service quản lý xe vào/ra bãi
    /// </summary>
    public interface IParkingService
    {
        Task<ParkingTicketResponse> CheckInAsync(CheckInRequest request, int staffUserId);
        Task<ParkingTicketResponse> CheckOutAsync(CheckOutRequest request, int staffUserId);
        Task<IEnumerable<ParkingTicketResponse>> GetActiveTicketsAsync();
        Task<IEnumerable<ParkingTicketResponse>> GetHistoryAsync(DateTime? from, DateTime? to);
        Task<ParkingTicketResponse?> GetByIdAsync(int id);
    }
}
