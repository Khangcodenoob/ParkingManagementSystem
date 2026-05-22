using AutoMapper;
using ParkingManagement.Application.DTOs.Vehicle;
using ParkingManagement.Application.Interfaces;
using ParkingManagement.Domain.Entities;
using ParkingManagement.Domain.Interfaces;

namespace ParkingManagement.Application.Services
{
    /// <summary>
    /// Service quản lý phương tiện CRUD
    /// </summary>
    public class VehicleService : IVehicleService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public VehicleService(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<IEnumerable<VehicleResponse>> GetAllAsync()
        {
            var vehicles = await _unitOfWork.Repository<Vehicle>().GetAllAsync();
            // Lấy kèm VehicleType để mapping
            var vehiclesWithType = new List<Vehicle>();
            foreach (var v in vehicles)
            {
                var type = await _unitOfWork.Repository<VehicleType>().GetByIdAsync(v.VehicleTypeId);
                v.VehicleType = type!;
                vehiclesWithType.Add(v);
            }
            return _mapper.Map<IEnumerable<VehicleResponse>>(vehiclesWithType);
        }

        public async Task<VehicleResponse?> GetByIdAsync(int id)
        {
            var vehicle = await _unitOfWork.Repository<Vehicle>().GetByIdAsync(id);
            if (vehicle == null) return null;

            vehicle.VehicleType = (await _unitOfWork.Repository<VehicleType>()
                .GetByIdAsync(vehicle.VehicleTypeId))!;

            return _mapper.Map<VehicleResponse>(vehicle);
        }

        public async Task<VehicleResponse> CreateAsync(VehicleRequest request)
        {
            // Kiểm tra biển số trùng
            if (await LicensePlateExistsAsync(request.LicensePlate))
                throw new InvalidOperationException($"Biển số xe '{request.LicensePlate}' đã tồn tại trong hệ thống");

            // Kiểm tra loại xe hợp lệ
            var vehicleType = await _unitOfWork.Repository<VehicleType>().GetByIdAsync(request.VehicleTypeId);
            if (vehicleType == null)
                throw new InvalidOperationException("Loại xe không hợp lệ");

            var vehicle = _mapper.Map<Vehicle>(request);
            vehicle.CreatedAt = DateTime.UtcNow;

            await _unitOfWork.Repository<Vehicle>().AddAsync(vehicle);
            await _unitOfWork.SaveChangesAsync();

            vehicle.VehicleType = vehicleType;
            return _mapper.Map<VehicleResponse>(vehicle);
        }

        public async Task<VehicleResponse?> UpdateAsync(int id, VehicleRequest request)
        {
            var vehicle = await _unitOfWork.Repository<Vehicle>().GetByIdAsync(id);
            if (vehicle == null) return null;

            // Kiểm tra biển số trùng (loại trừ xe hiện tại)
            if (await LicensePlateExistsAsync(request.LicensePlate, id))
                throw new InvalidOperationException($"Biển số xe '{request.LicensePlate}' đã được sử dụng");

            // Cập nhật thông tin
            vehicle.LicensePlate = request.LicensePlate;
            vehicle.OwnerName = request.OwnerName;
            vehicle.OwnerPhone = request.OwnerPhone;
            vehicle.Color = request.Color;
            vehicle.Brand = request.Brand;
            vehicle.VehicleTypeId = request.VehicleTypeId;
            vehicle.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Repository<Vehicle>().Update(vehicle);
            await _unitOfWork.SaveChangesAsync();

            vehicle.VehicleType = (await _unitOfWork.Repository<VehicleType>()
                .GetByIdAsync(vehicle.VehicleTypeId))!;
            return _mapper.Map<VehicleResponse>(vehicle);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var vehicle = await _unitOfWork.Repository<Vehicle>().GetByIdAsync(id);
            if (vehicle == null) return false;

            // Soft delete - không xóa vật lý
            vehicle.IsActive = false;
            vehicle.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Repository<Vehicle>().Update(vehicle);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<bool> LicensePlateExistsAsync(string licensePlate, int? excludeId = null)
        {
            if (excludeId.HasValue)
                return await _unitOfWork.Repository<Vehicle>()
                    .ExistsAsync(v => v.LicensePlate == licensePlate && v.Id != excludeId.Value && v.IsActive);

            return await _unitOfWork.Repository<Vehicle>()
                .ExistsAsync(v => v.LicensePlate == licensePlate && v.IsActive);
        }
    }
}
