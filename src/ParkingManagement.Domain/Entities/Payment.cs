using ParkingManagement.Domain.Common;

namespace ParkingManagement.Domain.Entities
{
    /// <summary>
    /// Thanh toán phí gửi xe
    /// </summary>
    public class Payment : BaseEntity
    {
        public decimal Amount { get; set; }                        // Số tiền thanh toán
        public DateTime PaidAt { get; set; } = DateTime.UtcNow;   // Thời gian thanh toán
        public string PaymentMethod { get; set; } = "Cash";        // Phương thức: Cash, Card...
        public string? TransactionCode { get; set; }               // Mã giao dịch

        // Foreign key
        public int ParkingTicketId { get; set; }

        // Navigation property
        public ParkingTicket ParkingTicket { get; set; } = null!;
    }
}
