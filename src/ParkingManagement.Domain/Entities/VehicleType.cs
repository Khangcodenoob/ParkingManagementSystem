using ParkingManagement.Domain.Common;
using ParkingManagement.Domain.Enums;

namespace ParkingManagement.Domain.Entities
{
    /// <summary>
    /// Loại phương tiện (Xe máy, Ô tô, Xe đạp)
    /// </summary>
    public class VehicleType : BaseEntity
    {
        public string Name { get; set; } = string.Empty;                   // Tên loại xe
        public VehicleCategory Category { get; set; }                      // Enum loại xe

        // Navigation property
        public ICollection<Vehicle> Vehicles { get; set; } = new List<Vehicle>();
        public ICollection<PriceRule> PriceRules { get; set; } = new List<PriceRule>();
    }
}
