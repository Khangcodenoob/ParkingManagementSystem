using ParkingManagement.Application.DTOs.Payment;
using ParkingManagement.Application.Interfaces;
using ParkingManagement.Domain.Entities;
using ParkingManagement.Domain.Interfaces;

namespace ParkingManagement.Application.Services
{
    public class PaymentQueryService : IPaymentQueryService
    {
        private readonly IUnitOfWork _unitOfWork;

        public PaymentQueryService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<PaymentListResponse>> GetPaymentsAsync(DateTime? fromUtc, DateTime? toUtc)
        {
            var from = fromUtc ?? DateTime.UtcNow.AddDays(-30);
            var to = toUtc ?? DateTime.UtcNow;

            var payments = (await _unitOfWork.Repository<Payment>().GetAllAsync())
                .Where(p => p.PaidAt >= from && p.PaidAt <= to)
                .OrderByDescending(p => p.PaidAt)
                .ToList();

            var list = new List<PaymentListResponse>();
            foreach (var p in payments)
            {
                var ticket = await _unitOfWork.Repository<ParkingTicket>().GetByIdAsync(p.ParkingTicketId);
                if (ticket == null) continue;

                var vehicle = await _unitOfWork.Repository<Vehicle>().GetByIdAsync(ticket.VehicleId);
                User? checkoutUser = null;
                if (ticket.CheckedOutByUserId.HasValue)
                    checkoutUser = await _unitOfWork.Repository<User>().GetByIdAsync(ticket.CheckedOutByUserId.Value);

                list.Add(new PaymentListResponse
                {
                    Id = p.Id,
                    Amount = p.Amount,
                    PaidAt = p.PaidAt,
                    PaymentMethod = p.PaymentMethod,
                    TransactionCode = p.TransactionCode,
                    TicketCode = ticket.TicketCode,
                    LicensePlate = vehicle?.LicensePlate ?? "",
                    StaffName = checkoutUser?.FullName,
                });
            }

            return list;
        }
    }
}
