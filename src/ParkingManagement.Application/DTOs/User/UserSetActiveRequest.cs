using System.ComponentModel.DataAnnotations;

namespace ParkingManagement.Application.DTOs.User
{
    public class UserSetActiveRequest
    {
        [Required]
        public bool IsActive { get; set; }
    }
}
