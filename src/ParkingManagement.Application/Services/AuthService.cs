using ParkingManagement.Application.DTOs.Auth;
using ParkingManagement.Application.Interfaces;
using ParkingManagement.Domain.Entities;
using ParkingManagement.Domain.Interfaces;

namespace ParkingManagement.Application.Services
{
    /// <summary>
    /// Service xử lý đăng nhập và đăng ký tài khoản
    /// </summary>
    public class AuthService : IAuthService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IJwtService _jwtService;

        public AuthService(IUnitOfWork unitOfWork, IJwtService jwtService)
        {
            _unitOfWork = unitOfWork;
            _jwtService = jwtService;
        }

        public async Task<LoginResponse> LoginAsync(LoginRequest request)
        {
            // Tìm user theo username
            var user = await _unitOfWork.Repository<User>()
                .FirstOrDefaultAsync(u => u.Username == request.Username && u.IsActive);

            if (user == null)
                throw new UnauthorizedAccessException("Tên đăng nhập hoặc mật khẩu không đúng");

            // Kiểm tra mật khẩu (BCrypt)
            if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
                throw new UnauthorizedAccessException("Tên đăng nhập hoặc mật khẩu không đúng");

            // Lấy thông tin role
            var role = await _unitOfWork.Repository<Role>().GetByIdAsync(user.RoleId);
            if (role == null)
                throw new UnauthorizedAccessException("Tài khoản không có quyền hợp lệ");

            // Tạo JWT token (Exp trong token khớp JwtSettings:ExpiryHours)
            var (token, expiresAtUtc) = _jwtService.GenerateToken(user.Id, user.Username, role.Name);

            return new LoginResponse
            {
                Token = token,
                Username = user.Username,
                FullName = user.FullName,
                Role = role.Name,
                ExpiresAt = expiresAtUtc
            };
        }

        public async Task<bool> RegisterAsync(RegisterRequest request)
        {
            // Kiểm tra username đã tồn tại chưa
            if (await UsernameExistsAsync(request.Username))
                throw new InvalidOperationException("Tên đăng nhập đã được sử dụng");

            // Kiểm tra role hợp lệ
            var role = await _unitOfWork.Repository<Role>().GetByIdAsync(request.RoleId);
            if (role == null)
                throw new InvalidOperationException("Vai trò không hợp lệ");

            // Tạo mới user với mật khẩu đã hash
            var user = new User
            {
                Username = request.Username,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                FullName = request.FullName,
                Email = request.Email,
                PhoneNumber = request.PhoneNumber,
                RoleId = request.RoleId,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            await _unitOfWork.Repository<User>().AddAsync(user);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<bool> UsernameExistsAsync(string username)
        {
            return await _unitOfWork.Repository<User>().ExistsAsync(u => u.Username == username);
        }
    }
}
