using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ParkingManagement.Application.DTOs.User;
using ParkingManagement.Application.Interfaces;
using System.Security.Claims;

namespace ParkingManagement.API.Controllers
{
    /// <summary>
    /// Admin: list accounts and enable/disable login (parking staff reality).
    /// </summary>
    [ApiController]
    [Route("api/users")]
    [Authorize(Roles = "Admin")]
    public class UsersController : ControllerBase
    {
        private readonly IUserAdminService _userAdminService;

        public UsersController(IUserAdminService userAdminService)
        {
            _userAdminService = userAdminService;
        }

        private int GetCurrentUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier)
                ?? User.FindFirst("sub");
            return int.Parse(claim?.Value ?? "0");
        }

        /// <summary>All system accounts (no password fields).</summary>
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var users = await _userAdminService.GetAllAsync();
            return Ok(new { success = true, data = users });
        }

        /// <summary>Activate or deactivate an account. Cannot deactivate yourself.</summary>
        [HttpPatch("{id:int}/active")]
        public async Task<IActionResult> SetActive(int id, [FromBody] UserSetActiveRequest request)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            if (!request.IsActive && id == GetCurrentUserId())
                return BadRequest(new { success = false, message = "Không thể tự vô hiệu hoá tài khoản đang đăng nhập" });

            var updated = await _userAdminService.SetActiveAsync(id, request.IsActive);
            if (updated == null) return NotFound(new { success = false, message = "Không tìm thấy tài khoản" });

            return Ok(new
            {
                success = true,
                data = updated,
                message = request.IsActive ? "Đã kích hoạt tài khoản" : "Đã vô hiệu hoá tài khoản",
            });
        }
    }
}
