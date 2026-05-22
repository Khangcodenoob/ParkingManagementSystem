using ParkingManagement.Application.DTOs.PriceRule;

namespace ParkingManagement.Application.Interfaces
{
    /// <summary>
    /// Service quản lý bảng giá
    /// </summary>
    public interface IPriceRuleService
    {
        Task<IEnumerable<PriceRuleResponse>> GetAllAsync();
        Task<PriceRuleResponse?> GetByIdAsync(int id);
        Task<PriceRuleResponse> CreateAsync(PriceRuleRequest request);
        Task<PriceRuleResponse?> UpdateAsync(int id, PriceRuleRequest request);
        Task<bool> DeleteAsync(int id);
    }
}
