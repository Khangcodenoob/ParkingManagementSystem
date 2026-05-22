namespace ParkingManagement.Application.DTOs.Vehicle
{
    /// <summary>
    /// Response thông tin phương tiện
    /// </summary>
    public class VehicleResponse
    {
        public int Id { get; set; }
        public string LicensePlate { get; set; } = string.Empty;
        public string OwnerName { get; set; } = string.Empty;
        public string OwnerPhone { get; set; } = string.Empty;
        public string? Color { get; set; }
        public string? Brand { get; set; }
        public bool IsActive { get; set; }
        public int VehicleTypeId { get; set; }
        public string VehicleTypeName { get; set; } = string.Empty;
        public string VehicleCategory { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
