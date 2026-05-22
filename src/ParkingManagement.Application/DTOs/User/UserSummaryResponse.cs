namespace ParkingManagement.Application.DTOs.User
{
    /// <summary>
    /// Account row for admin user management (no secrets).
    /// </summary>
    public class UserSummaryResponse
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public int RoleId { get; set; }
        public bool IsActive { get; set; }
    }
}
