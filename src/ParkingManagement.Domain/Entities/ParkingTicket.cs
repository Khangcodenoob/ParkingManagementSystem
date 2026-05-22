using ParkingManagement.Domain.Common;
using ParkingManagement.Domain.Enums;

namespace ParkingManagement.Domain.Entities
{
    /// <summary>
    /// Vé gửi xe - ghi nhận xe vào/ra bãi
    /// </summary>
    public class ParkingTicket : BaseEntity
    {
        public string TicketCode { get; set; } = string.Empty;    // Mã vé tự động tạo
        public DateTime CheckInTime { get; set; }                  // Thời gian vào
        public DateTime? CheckOutTime { get; set; }                // Thời gian ra
        public decimal? Fee { get; set; }                          // Phí gửi xe đã tính
        public TicketStatus Status { get; set; } = TicketStatus.Active;
        public string? Note { get; set; }                          // Ghi chú

        // Foreign keys
        public int VehicleId { get; set; }
        public int CheckedInByUserId { get; set; }     // Nhân viên check-in
        public int? CheckedOutByUserId { get; set; }   // Nhân viên check-out
        public int PriceRuleId { get; set; }

        // Navigation properties
        public Vehicle Vehicle { get; set; } = null!;
        public User CheckedInByUser { get; set; } = null!;
        public User? CheckedOutByUser { get; set; }
        public PriceRule PriceRule { get; set; } = null!;
        public Payment? Payment { get; set; }
    }
}
