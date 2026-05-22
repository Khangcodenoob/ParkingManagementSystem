using ParkingManagement.Application.DTOs.Visitor;

namespace ParkingManagement.Application.Interfaces
{
    /// <summary>
    /// Service quản lý khách ra/vào
    /// </summary>
    public interface IVisitorService
    {
        Task<VisitorResponse> CheckInAsync(VisitorCheckInRequest request, int staffUserId);
        Task<VisitorResponse> CheckOutAsync(int visitorId, int staffUserId);
        Task<IEnumerable<VisitorResponse>> GetAllAsync();
        Task<IEnumerable<VisitorResponse>> GetHistoryAsync(DateTime? from, DateTime? to);
        Task<VisitorResponse?> GetByIdAsync(int id);
    }
}
