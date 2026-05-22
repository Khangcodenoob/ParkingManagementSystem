using System.ComponentModel.DataAnnotations;

namespace ParkingManagement.Application.DTOs.Parking
{
    /// <summary>
    /// Request check-out xe ra bãi
    /// </summary>
    public class CheckOutRequest
    {
        [Required(ErrorMessage = "Mã vé không được để trống")]
        public int TicketId { get; set; }

        /// <summary>Optional. Cash | Card | Transfer (default Cash).</summary>
        [MaxLength(50)]
        public string? PaymentMethod { get; set; }

        public string? Note { get; set; }
    }
}
