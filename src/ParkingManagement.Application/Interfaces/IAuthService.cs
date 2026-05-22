using ParkingManagement.Application.DTOs.Auth;

namespace ParkingManagement.Application.Interfaces
{
    /// <summary>
    /// Service xử lý xác thực và phân quyền
    /// </summary>
    public interface IAuthService
    {
        Task<LoginResponse> LoginAsync(LoginRequest request);
        Task<bool> RegisterAsync(RegisterRequest request);
        Task<bool> UsernameExistsAsync(string username);
    }
}
