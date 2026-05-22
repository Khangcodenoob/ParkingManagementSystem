namespace ParkingManagement.Application.DTOs.Payment
{
    /// <summary>
    /// One settled payment row for admin payment history.
    /// </summary>
    public class PaymentListResponse
    {
        public int Id { get; set; }
        public decimal Amount { get; set; }
        public DateTime PaidAt { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
        public string? TransactionCode { get; set; }
        public string TicketCode { get; set; } = string.Empty;
        public string LicensePlate { get; set; } = string.Empty;
        public string? StaffName { get; set; }
    }
}
