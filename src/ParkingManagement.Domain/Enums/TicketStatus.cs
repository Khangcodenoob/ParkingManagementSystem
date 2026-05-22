namespace ParkingManagement.Domain.Enums
{
    /// <summary>
    /// Trạng thái vé gửi xe
    /// </summary>
    public enum TicketStatus
    {
        Active = 1,      // Xe đang trong bãi
        Completed = 2,   // Xe đã ra
        Cancelled = 3    // Đã huỷ
    }
}
