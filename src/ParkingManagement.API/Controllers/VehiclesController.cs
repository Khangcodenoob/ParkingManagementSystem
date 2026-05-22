using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ParkingManagement.Application.DTOs.Vehicle;
using ParkingManagement.Application.Interfaces;

namespace ParkingManagement.API.Controllers
{
    /// <summary>
    /// Controller quản lý phương tiện
    /// </summary>
    [ApiController]
    [Route("api/vehicles")]
    [Authorize]
    public class VehiclesController : ControllerBase
    {
        private readonly IVehicleService _vehicleService;

        public VehiclesController(IVehicleService vehicleService)
        {
            _vehicleService = vehicleService;
        }

        /// <summary>Lấy danh sách tất cả phương tiện</summary>
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var vehicles = await _vehicleService.GetAllAsync();
            return Ok(new { success = true, data = vehicles });
        }

        /// <summary>Lấy thông tin phương tiện theo ID</summary>
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var vehicle = await _vehicleService.GetByIdAsync(id);
            if (vehicle == null) return NotFound(new { success = false, message = "Không tìm thấy phương tiện" });
            return Ok(new { success = true, data = vehicle });
        }

        /// <summary>Thêm phương tiện mới</summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] VehicleRequest request)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var result = await _vehicleService.CreateAsync(request);
            return CreatedAtAction(nameof(GetById), new { id = result.Id },
                new { success = true, data = result, message = "Thêm phương tiện thành công" });
        }

        /// <summary>Cập nhật thông tin phương tiện</summary>
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] VehicleRequest request)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var result = await _vehicleService.UpdateAsync(id, request);
            if (result == null) return NotFound(new { success = false, message = "Không tìm thấy phương tiện" });
            return Ok(new { success = true, data = result, message = "Cập nhật thành công" });
        }

        /// <summary>Xóa phương tiện (soft delete)</summary>
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _vehicleService.DeleteAsync(id);
            if (!result) return NotFound(new { success = false, message = "Không tìm thấy phương tiện" });
            return Ok(new { success = true, message = "Xóa phương tiện thành công" });
        }
    }
}
