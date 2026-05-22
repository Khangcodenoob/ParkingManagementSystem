using ParkingManagement.Domain.Common;
using ParkingManagement.Domain.Enums;

namespace ParkingManagement.Domain.Entities
{
    /// <summary>
    /// Bảng giá gửi xe theo loại xe và cách tính
    /// </summary>
    public class PriceRule : BaseEntity
    {
        public string Name { get; set; } = string.Empty;          // Tên bảng giá
        public PricingType PricingType { get; set; }              // Tính theo giờ hay lượt
        public decimal Price { get; set; }                         // Đơn giá
        public bool IsActive { get; set; } = true;

        // Foreign key
        public int VehicleTypeId { get; set; }

        // Navigation property
        public VehicleType VehicleType { get; set; } = null!;
    }
}
