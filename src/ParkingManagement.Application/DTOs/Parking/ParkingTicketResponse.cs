namespace ParkingManagement.Application.DTOs.Parking
{
    /// <summary>
    /// Response thông tin vé gửi xe
    /// </summary>
    public class ParkingTicketResponse
    {
        public int Id { get; set; }
        public string TicketCode { get; set; } = string.Empty;
        public DateTime CheckInTime { get; set; }
        public DateTime? CheckOutTime { get; set; }
        public decimal? Fee { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? Note { get; set; }

        // Thông tin xe
        public int VehicleId { get; set; }
        public string LicensePlate { get; set; } = string.Empty;
        public string OwnerName { get; set; } = string.Empty;
        public string VehicleTypeName { get; set; } = string.Empty;

        // Thông tin bảng giá
        public string PriceRuleName { get; set; } = string.Empty;
        public decimal PriceRuleAmount { get; set; }
        public string PricingType { get; set; } = string.Empty;

        // Nhân viên
        public string CheckedInByName { get; set; } = string.Empty;
        public string? CheckedOutByName { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
