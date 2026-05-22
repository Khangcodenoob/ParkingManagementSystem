using System.ComponentModel.DataAnnotations;

namespace ParkingManagement.Application.DTOs.Visitor
{
    /// <summary>
    /// Request ghi nhận khách vào
    /// </summary>
    public class VisitorCheckInRequest
    {
        [Required(ErrorMessage = "Họ tên không được để trống")]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Số điện thoại không được để trống")]
        [Phone(ErrorMessage = "Số điện thoại không hợp lệ")]
        [MaxLength(15)]
        public string PhoneNumber { get; set; } = string.Empty;

        [Required(ErrorMessage = "CCCD/CMND không được để trống")]
        [MaxLength(20)]
        public string IdCardNumber { get; set; } = string.Empty;

        [Required(ErrorMessage = "Mục đích vào không được để trống")]
        [MaxLength(200)]
        public string Purpose { get; set; } = string.Empty;

        public string? Note { get; set; }
    }
}
