namespace ParkingManagement.Application.DTOs.Alert
{
    /// <summary>
    /// Computed operational alert for navbar (no DB table).
    /// </summary>
    public class OperationalAlertDto
    {
        public string Id { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public string Severity { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string RoutePath { get; set; } = string.Empty;
        public DateTime TriggeredAt { get; set; }
    }
}
