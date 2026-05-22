using ParkingManagement.Domain.Common;

namespace ParkingManagement.Domain.Entities
{
    /// <summary>
    /// Phương tiện đăng ký trong hệ thống
    /// </summary>
    public class Vehicle : BaseEntity
    {
        public string LicensePlate { get; set; } = string.Empty;   // Biển số xe
        public string OwnerName { get; set; } = string.Empty;      // Tên chủ xe
        public string OwnerPhone { get; set; } = string.Empty;     // Số điện thoại
        public string? Color { get; set; }                          // Màu xe (tuỳ chọn)
        public string? Brand { get; set; }                          // Thương hiệu (tuỳ chọn)
        public bool IsActive { get; set; } = true;

        // Foreign key
        public int VehicleTypeId { get; set; }

        // Navigation property
        public VehicleType VehicleType { get; set; } = null!;
        public ICollection<ParkingTicket> ParkingTickets { get; set; } = new List<ParkingTicket>();
    }
}
