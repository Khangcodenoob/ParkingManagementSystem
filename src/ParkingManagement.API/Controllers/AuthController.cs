using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ParkingManagement.Application.DTOs.Auth;
using ParkingManagement.Application.Interfaces;

namespace ParkingManagement.API.Controllers
{
    /// <summary>
    /// Controller xử lý đăng nhập và đăng ký tài khoản
    /// </summary>
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        /// <summary>Đăng nhập và lấy JWT token</summary>
        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _authService.LoginAsync(request);
            return Ok(new { success = true, data = result, message = "Đăng nhập thành công" });
        }

        /// <summary>Đăng ký tài khoản mới (chỉ Admin)</summary>
        [HttpPost("register")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            await _authService.RegisterAsync(request);
            return Ok(new { success = true, message = "Tạo tài khoản thành công" });
        }
    }
}
