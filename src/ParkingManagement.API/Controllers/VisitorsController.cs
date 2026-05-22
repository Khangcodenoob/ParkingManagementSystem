using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ParkingManagement.Application.DTOs.Visitor;
using ParkingManagement.Application.Interfaces;
using System.Security.Claims;

namespace ParkingManagement.API.Controllers
{
    /// <summary>
    /// Controller quản lý khách ra/vào
    /// </summary>
    [ApiController]
    [Route("api/visitors")]
    [Authorize]
    public class VisitorsController : ControllerBase
    {
        private readonly IVisitorService _visitorService;

        public VisitorsController(IVisitorService visitorService)
        {
            _visitorService = visitorService;
        }

        private int GetCurrentUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier)
                ?? User.FindFirst("sub");
            return int.Parse(claim?.Value ?? "0");
        }

        /// <summary>Ghi nhận khách vào</summary>
        [HttpPost("check-in")]
        public async Task<IActionResult> CheckIn([FromBody] VisitorCheckInRequest request)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var staffId = GetCurrentUserId();
            var result = await _visitorService.CheckInAsync(request, staffId);
            return Ok(new { success = true, data = result, message = "Ghi nhận khách vào thành công" });
        }

        /// <summary>Ghi nhận khách ra</summary>
        [HttpPost("check-out/{visitorId:int}")]
        public async Task<IActionResult> CheckOut(int visitorId)
        {
            var staffId = GetCurrentUserId();
            var result = await _visitorService.CheckOutAsync(visitorId, staffId);
            return Ok(new { success = true, data = result, message = "Ghi nhận khách ra thành công" });
        }

        /// <summary>Danh sách khách hiện tại</summary>
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var visitors = await _visitorService.GetAllAsync();
            return Ok(new { success = true, data = visitors });
        }

        /// <summary>Lịch sử khách ra/vào</summary>
        [HttpGet("history")]
        public async Task<IActionResult> GetHistory(
            [FromQuery] DateTime? from,
            [FromQuery] DateTime? to)
        {
            var visitors = await _visitorService.GetHistoryAsync(from, to);
            return Ok(new { success = true, data = visitors });
        }

        /// <summary>Chi tiết khách theo ID</summary>
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var visitor = await _visitorService.GetByIdAsync(id);
            if (visitor == null) return NotFound(new { success = false, message = "Không tìm thấy khách" });
            return Ok(new { success = true, data = visitor });
        }
    }
}
