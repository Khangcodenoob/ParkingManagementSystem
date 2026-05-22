using ParkingManagement.Domain.Common;

namespace ParkingManagement.Domain.Entities
{
    /// <summary>
    /// Tài khoản người dùng hệ thống
    /// </summary>
    public class User : BaseEntity
    {
        public string Username { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;  // BCrypt hash
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public bool IsActive { get; set; } = true;

        // Foreign key
        public int RoleId { get; set; }

        // Navigation property
        public Role Role { get; set; } = null!;
    }
}
