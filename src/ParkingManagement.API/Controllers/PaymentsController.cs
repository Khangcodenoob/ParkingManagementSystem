using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ParkingManagement.Application.Interfaces;

namespace ParkingManagement.API.Controllers
{
    /// <summary>
    /// Admin: payment history from Payments table (actual cash/card rows).
    /// </summary>
    [ApiController]
    [Route("api/payments")]
    [Authorize(Roles = "Admin")]
    public class PaymentsController : ControllerBase
    {
        private readonly IPaymentQueryService _paymentQueryService;

        public PaymentsController(IPaymentQueryService paymentQueryService)
        {
            _paymentQueryService = paymentQueryService;
        }

        /// <summary>List payments in range (UTC). Defaults: last 30 days.</summary>
        [HttpGet]
        public async Task<IActionResult> GetList([FromQuery] DateTime? from, [FromQuery] DateTime? to)
        {
            var rows = await _paymentQueryService.GetPaymentsAsync(from, to);
            return Ok(new { success = true, data = rows });
        }
    }
}
