namespace ParkingManagement.Domain.Common
{
    /// <summary>
    /// Entity cơ sở chứa các trường chung (audit fields)
    /// </summary>
    public abstract class BaseEntity
    {
        public int Id { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}
