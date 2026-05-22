using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ParkingManagement.Application.Interfaces;

namespace ParkingManagement.API.Controllers
{
    [ApiController]
    [Route("api/alerts")]
    [Authorize]
    public class AlertsController : ControllerBase
    {
        private readonly IOperationalAlertService _operationalAlertService;

        public AlertsController(IOperationalAlertService operationalAlertService)
        {
            _operationalAlertService = operationalAlertService;
        }

        /// <summary>Computed alerts from current parking / visitor state (Staff + Admin).</summary>
        [HttpGet("operational")]
        public async Task<IActionResult> GetOperational(CancellationToken cancellationToken)
        {
            var alerts = await _operationalAlertService.GetAlertsAsync(cancellationToken);
            return Ok(new { success = true, data = alerts });
        }
    }
}
