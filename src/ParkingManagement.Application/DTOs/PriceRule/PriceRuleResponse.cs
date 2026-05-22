namespace ParkingManagement.Application.DTOs.PriceRule
{
    /// <summary>
    /// Response thông tin bảng giá
    /// </summary>
    public class PriceRuleResponse
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string PricingType { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public bool IsActive { get; set; }
        public int VehicleTypeId { get; set; }
        public string VehicleTypeName { get; set; } = string.Empty;
        public string VehicleCategory { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
