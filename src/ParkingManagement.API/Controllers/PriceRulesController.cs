using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ParkingManagement.Application.DTOs.PriceRule;
using ParkingManagement.Application.Interfaces;

namespace ParkingManagement.API.Controllers
{
    /// <summary>
    /// Controller quản lý bảng giá gửi xe
    /// </summary>
    [ApiController]
    [Route("api/price-rules")]
    [Authorize]
    public class PriceRulesController : ControllerBase
    {
        private readonly IPriceRuleService _priceRuleService;

        public PriceRulesController(IPriceRuleService priceRuleService)
        {
            _priceRuleService = priceRuleService;
        }

        /// <summary>Danh sách bảng giá</summary>
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var rules = await _priceRuleService.GetAllAsync();
            return Ok(new { success = true, data = rules });
        }

        /// <summary>Chi tiết bảng giá theo ID</summary>
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var rule = await _priceRuleService.GetByIdAsync(id);
            if (rule == null) return NotFound(new { success = false, message = "Không tìm thấy bảng giá" });
            return Ok(new { success = true, data = rule });
        }

        /// <summary>Thêm bảng giá mới (Admin only)</summary>
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] PriceRuleRequest request)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var result = await _priceRuleService.CreateAsync(request);
            return CreatedAtAction(nameof(GetById), new { id = result.Id },
                new { success = true, data = result, message = "Thêm bảng giá thành công" });
        }

        /// <summary>Cập nhật bảng giá (Admin only)</summary>
        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] PriceRuleRequest request)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var result = await _priceRuleService.UpdateAsync(id, request);
            if (result == null) return NotFound(new { success = false, message = "Không tìm thấy bảng giá" });
            return Ok(new { success = true, data = result, message = "Cập nhật bảng giá thành công" });
        }

        /// <summary>Xóa bảng giá (Admin only)</summary>
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _priceRuleService.DeleteAsync(id);
            if (!result) return NotFound(new { success = false, message = "Không tìm thấy bảng giá" });
            return Ok(new { success = true, message = "Xóa bảng giá thành công" });
        }
    }
}
