using System.ComponentModel.DataAnnotations;

namespace ParkingManagement.Application.DTOs.Parking
{
    /// <summary>
    /// Request check-in xe vào bãi
    /// </summary>
    public class CheckInRequest
    {
        [Required(ErrorMessage = "Mã xe không được để trống")]
        public int VehicleId { get; set; }

        [Required(ErrorMessage = "Bảng giá không được để trống")]
        public int PriceRuleId { get; set; }

        public string? Note { get; set; }
    }
}
