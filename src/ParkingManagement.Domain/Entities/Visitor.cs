using ParkingManagement.Domain.Common;
using ParkingManagement.Domain.Enums;

namespace ParkingManagement.Domain.Entities
{
    /// <summary>
    /// Khách ra/vào toà nhà/bãi xe
    /// </summary>
    public class Visitor : BaseEntity
    {
        public string FullName { get; set; } = string.Empty;       // Họ tên
        public string PhoneNumber { get; set; } = string.Empty;    // Số điện thoại
        public string IdCardNumber { get; set; } = string.Empty;   // CCCD/CMND
        public string Purpose { get; set; } = string.Empty;        // Mục đích vào
        public DateTime CheckInTime { get; set; }                  // Thời gian vào
        public DateTime? CheckOutTime { get; set; }                // Thời gian ra
        public VisitorStatus Status { get; set; } = VisitorStatus.Inside;
        public string? Note { get; set; }                          // Ghi chú

        // Foreign key - nhân viên ghi nhận
        public int RegisteredByUserId { get; set; }
        public User RegisteredByUser { get; set; } = null!;
    }
}
