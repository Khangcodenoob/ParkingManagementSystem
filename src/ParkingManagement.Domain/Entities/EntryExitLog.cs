using ParkingManagement.Domain.Common;

namespace ParkingManagement.Domain.Entities
{
    /// <summary>
    /// Log ra/vào tổng hợp (xe và người)
    /// </summary>
    public class EntryExitLog : BaseEntity
    {
        public string EntityType { get; set; } = string.Empty;    // "Vehicle" hoặc "Visitor"
        public int EntityId { get; set; }                          // ID của xe hoặc khách
        public string Action { get; set; } = string.Empty;         // "CheckIn" / "CheckOut"
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        public string? Description { get; set; }
        public int PerformedByUserId { get; set; }
        public User PerformedByUser { get; set; } = null!;
    }
}
