using ParkingManagement.Application.DTOs.User;

namespace ParkingManagement.Application.Interfaces
{
    public interface IUserAdminService
    {
        Task<IReadOnlyList<UserSummaryResponse>> GetAllAsync();
        Task<UserSummaryResponse?> SetActiveAsync(int userId, bool isActive);
    }
}
