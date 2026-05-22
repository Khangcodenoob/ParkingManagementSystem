using ParkingManagement.Application.DTOs.Payment;

namespace ParkingManagement.Application.Interfaces
{
    public interface IPaymentQueryService
    {
        Task<IReadOnlyList<PaymentListResponse>> GetPaymentsAsync(DateTime? fromUtc, DateTime? toUtc);
    }
}
