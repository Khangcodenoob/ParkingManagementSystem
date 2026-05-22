namespace ParkingManagement.Application.Interfaces
{
    /// <summary>
    /// JWT Service - tạo và validate token
    /// </summary>
    public interface IJwtService
    {
        (string Token, DateTime ExpiresAtUtc) GenerateToken(int userId, string username, string role);
        int? ValidateToken(string token);
    }
}
