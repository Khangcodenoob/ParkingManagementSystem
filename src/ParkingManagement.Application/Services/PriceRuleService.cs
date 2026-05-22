using AutoMapper;
using ParkingManagement.Application.DTOs.PriceRule;
using ParkingManagement.Application.Interfaces;
using ParkingManagement.Domain.Entities;
using ParkingManagement.Domain.Interfaces;

namespace ParkingManagement.Application.Services
{
    public class PriceRuleService : IPriceRuleService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public PriceRuleService(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<IEnumerable<PriceRuleResponse>> GetAllAsync()
        {
            var rules = await _unitOfWork.Repository<PriceRule>().GetAllAsync();
            var result = new List<PriceRuleResponse>();
            foreach (var r in rules)
            {
                r.VehicleType = (await _unitOfWork.Repository<VehicleType>().GetByIdAsync(r.VehicleTypeId))!;
                result.Add(_mapper.Map<PriceRuleResponse>(r));
            }
            return result;
        }

        public async Task<PriceRuleResponse?> GetByIdAsync(int id)
        {
            var rule = await _unitOfWork.Repository<PriceRule>().GetByIdAsync(id);
            if (rule == null) return null;
            rule.VehicleType = (await _unitOfWork.Repository<VehicleType>().GetByIdAsync(rule.VehicleTypeId))!;
            return _mapper.Map<PriceRuleResponse>(rule);
        }

        public async Task<PriceRuleResponse> CreateAsync(PriceRuleRequest request)
        {
            var vehicleType = await _unitOfWork.Repository<VehicleType>().GetByIdAsync(request.VehicleTypeId);
            if (vehicleType == null)
                throw new InvalidOperationException("Loại xe không hợp lệ");

            var rule = _mapper.Map<PriceRule>(request);
            rule.CreatedAt = DateTime.UtcNow;
            await _unitOfWork.Repository<PriceRule>().AddAsync(rule);
            await _unitOfWork.SaveChangesAsync();
            rule.VehicleType = vehicleType;
            return _mapper.Map<PriceRuleResponse>(rule);
        }

        public async Task<PriceRuleResponse?> UpdateAsync(int id, PriceRuleRequest request)
        {
            var rule = await _unitOfWork.Repository<PriceRule>().GetByIdAsync(id);
            if (rule == null) return null;

            var vehicleType = await _unitOfWork.Repository<VehicleType>().GetByIdAsync(request.VehicleTypeId);
            if (vehicleType == null)
                throw new InvalidOperationException("Loại xe không hợp lệ");

            rule.Name = request.Name;
            rule.PricingType = request.PricingType;
            rule.Price = request.Price;
            rule.VehicleTypeId = request.VehicleTypeId;
            rule.IsActive = request.IsActive;
            rule.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Repository<PriceRule>().Update(rule);
            await _unitOfWork.SaveChangesAsync();
            rule.VehicleType = vehicleType;
            return _mapper.Map<PriceRuleResponse>(rule);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var rule = await _unitOfWork.Repository<PriceRule>().GetByIdAsync(id);
            if (rule == null) return false;
            rule.IsActive = false;
            rule.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Repository<PriceRule>().Update(rule);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }
    }
}
