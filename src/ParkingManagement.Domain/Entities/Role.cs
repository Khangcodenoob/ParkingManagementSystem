using ParkingManagement.Domain.Common;

namespace ParkingManagement.Domain.Entities
{
    /// <summary>
    /// Vai trò người dùng (Admin, Staff)
    /// </summary>
    public class Role : BaseEntity
    {
        public string Name { get; set; } = string.Empty;        // Admin, Staff
        public string Description { get; set; } = string.Empty;

        // Navigation property
        public ICollection<User> Users { get; set; } = new List<User>();
    }
}
