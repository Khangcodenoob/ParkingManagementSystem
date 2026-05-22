using System.ComponentModel.DataAnnotations;

namespace ParkingManagement.Application.DTOs.Vehicle
{
    /// <summary>
    /// Request tạo/cập nhật phương tiện
    /// </summary>
    public class VehicleRequest
    {
        [Required(ErrorMessage = "Biển số xe không được để trống")]
        [MaxLength(20, ErrorMessage = "Biển số xe tối đa 20 ký tự")]
        public string LicensePlate { get; set; } = string.Empty;

        [Required(ErrorMessage = "Tên chủ xe không được để trống")]
        [MaxLength(100)]
        public string OwnerName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Số điện thoại không được để trống")]
        [Phone(ErrorMessage = "Số điện thoại không hợp lệ")]
        [MaxLength(15)]
        public string OwnerPhone { get; set; } = string.Empty;

        public string? Color { get; set; }
        public string? Brand { get; set; }

        [Required(ErrorMessage = "Loại xe không được để trống")]
        public int VehicleTypeId { get; set; }
    }
}
