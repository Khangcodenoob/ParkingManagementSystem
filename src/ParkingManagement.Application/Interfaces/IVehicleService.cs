using ParkingManagement.Application.DTOs.Vehicle;

namespace ParkingManagement.Application.Interfaces
{
    /// <summary>
    /// Service quản lý phương tiện
    /// </summary>
    public interface IVehicleService
    {
        Task<IEnumerable<VehicleResponse>> GetAllAsync();
        Task<VehicleResponse?> GetByIdAsync(int id);
        Task<VehicleResponse> CreateAsync(VehicleRequest request);
        Task<VehicleResponse?> UpdateAsync(int id, VehicleRequest request);
        Task<bool> DeleteAsync(int id);
        Task<bool> LicensePlateExistsAsync(string licensePlate, int? excludeId = null);
    }
}
