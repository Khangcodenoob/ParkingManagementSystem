using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ParkingManagement.Application.DTOs.Parking;
using ParkingManagement.Application.Interfaces;
using System.Security.Claims;

namespace ParkingManagement.API.Controllers
{
    /// <summary>
    /// Controller quản lý xe vào/ra bãi
    /// </summary>
    [ApiController]
    [Route("api/parking")]
    [Authorize]
    public class ParkingController : ControllerBase
    {
        private readonly IParkingService _parkingService;

        public ParkingController(IParkingService parkingService)
        {
            _parkingService = parkingService;
        }

        /// <summary>Lấy ID của nhân viên đang đăng nhập từ JWT token</summary>
        private int GetCurrentUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier)
                ?? User.FindFirst("sub");
            return int.Parse(claim?.Value ?? "0");
        }

        /// <summary>Check-in xe vào bãi</summary>
        [HttpPost("check-in")]
        public async Task<IActionResult> CheckIn([FromBody] CheckInRequest request)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var staffId = GetCurrentUserId();
            var result = await _parkingService.CheckInAsync(request, staffId);
            return Ok(new { success = true, data = result, message = "Check-in thành công" });
        }

        /// <summary>Check-out xe ra bãi và tính phí</summary>
        [HttpPost("check-out")]
        public async Task<IActionResult> CheckOut([FromBody] CheckOutRequest request)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var staffId = GetCurrentUserId();
            var result = await _parkingService.CheckOutAsync(request, staffId);
            return Ok(new { success = true, data = result, message = $"Check-out thành công. Phí: {result.Fee:N0} VND" });
        }

        /// <summary>Danh sách xe đang trong bãi</summary>
        [HttpGet("active")]
        public async Task<IActionResult> GetActive()
        {
            var tickets = await _parkingService.GetActiveTicketsAsync();
            return Ok(new { success = true, data = tickets });
        }

        /// <summary>Lịch sử xe vào/ra</summary>
        [HttpGet("history")]
        public async Task<IActionResult> GetHistory(
            [FromQuery] DateTime? from,
            [FromQuery] DateTime? to)
        {
            var tickets = await _parkingService.GetHistoryAsync(from, to);
            return Ok(new { success = true, data = tickets });
        }

        /// <summary>Chi tiết vé theo ID</summary>
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var ticket = await _parkingService.GetByIdAsync(id);
            if (ticket == null) return NotFound(new { success = false, message = "Không tìm thấy vé" });
            return Ok(new { success = true, data = ticket });
        }
    }
}
