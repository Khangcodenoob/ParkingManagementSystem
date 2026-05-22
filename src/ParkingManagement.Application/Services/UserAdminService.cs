using ParkingManagement.Application.DTOs.User;
using ParkingManagement.Application.Interfaces;
using ParkingManagement.Domain.Entities;
using ParkingManagement.Domain.Interfaces;

namespace ParkingManagement.Application.Services
{
    public class UserAdminService : IUserAdminService
    {
        private readonly IUnitOfWork _unitOfWork;

        public UserAdminService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<UserSummaryResponse>> GetAllAsync()
        {
            var users = (await _unitOfWork.Repository<User>().GetAllAsync())
                .OrderBy(u => u.Username)
                .ToList();

            var list = new List<UserSummaryResponse>();
            foreach (var u in users)
            {
                var role = await _unitOfWork.Repository<Role>().GetByIdAsync(u.RoleId);
                list.Add(new UserSummaryResponse
                {
                    Id = u.Id,
                    Username = u.Username,
                    FullName = u.FullName,
                    Email = u.Email,
                    PhoneNumber = u.PhoneNumber,
                    Role = role?.Name ?? "",
                    RoleId = u.RoleId,
                    IsActive = u.IsActive,
                });
            }

            return list;
        }

        public async Task<UserSummaryResponse?> SetActiveAsync(int userId, bool isActive)
        {
            var user = await _unitOfWork.Repository<User>().GetByIdAsync(userId);
            if (user == null) return null;

            user.IsActive = isActive;
            user.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Repository<User>().Update(user);
            await _unitOfWork.SaveChangesAsync();

            var role = await _unitOfWork.Repository<Role>().GetByIdAsync(user.RoleId);
            return new UserSummaryResponse
            {
                Id = user.Id,
                Username = user.Username,
                FullName = user.FullName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                Role = role?.Name ?? "",
                RoleId = user.RoleId,
                IsActive = user.IsActive,
            };
        }
    }
}
