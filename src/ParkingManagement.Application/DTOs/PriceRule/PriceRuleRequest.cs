using ParkingManagement.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace ParkingManagement.Application.DTOs.PriceRule
{
    /// <summary>
    /// Request tạo/cập nhật bảng giá
    /// </summary>
    public class PriceRuleRequest
    {
        [Required(ErrorMessage = "Tên bảng giá không được để trống")]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "Loại tính giá không được để trống")]
        public PricingType PricingType { get; set; }

        [Required(ErrorMessage = "Đơn giá không được để trống")]
        [Range(0, double.MaxValue, ErrorMessage = "Đơn giá phải >= 0")]
        public decimal Price { get; set; }

        [Required(ErrorMessage = "Loại xe không được để trống")]
        public int VehicleTypeId { get; set; }

        public bool IsActive { get; set; } = true;
    }
}
