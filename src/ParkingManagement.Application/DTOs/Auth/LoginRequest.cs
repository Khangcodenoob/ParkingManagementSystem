using System.ComponentModel.DataAnnotations;

namespace ParkingManagement.Application.DTOs.Auth
{
    /// <summary>
    /// Request đăng nhập
    /// </summary>
    public class LoginRequest
    {
        [Required(ErrorMessage = "Tên đăng nhập không được để trống")]
        public string Username { get; set; } = string.Empty;

        [Required(ErrorMessage = "Mật khẩu không được để trống")]
        public string Password { get; set; } = string.Empty;
    }
}
