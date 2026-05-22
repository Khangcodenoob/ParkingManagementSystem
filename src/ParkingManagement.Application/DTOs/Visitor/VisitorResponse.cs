namespace ParkingManagement.Application.DTOs.Visitor
{
    /// <summary>
    /// Response thông tin khách ra/vào
    /// </summary>
    public class VisitorResponse
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string IdCardNumber { get; set; } = string.Empty;
        public string Purpose { get; set; } = string.Empty;
        public DateTime CheckInTime { get; set; }
        public DateTime? CheckOutTime { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? Note { get; set; }
        public string RegisteredByName { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
