using AutoMapper;
using ParkingManagement.Application.DTOs.Parking;
using ParkingManagement.Application.Interfaces;
using ParkingManagement.Domain.Entities;
using ParkingManagement.Domain.Enums;
using ParkingManagement.Domain.Interfaces;

namespace ParkingManagement.Application.Services
{
    /// <summary>
    /// Service quản lý xe vào/ra bãi - tính phí tự động
    /// </summary>
    public class ParkingService : IParkingService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public ParkingService(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<ParkingTicketResponse> CheckInAsync(CheckInRequest request, int staffUserId)
        {
            // Kiểm tra xe tồn tại
            var vehicle = await _unitOfWork.Repository<Vehicle>().GetByIdAsync(request.VehicleId);
            if (vehicle == null)
                throw new InvalidOperationException("Xe không tồn tại trong hệ thống");

            // Kiểm tra xe có đang trong bãi không
            var activeTicket = await _unitOfWork.Repository<ParkingTicket>()
                .FirstOrDefaultAsync(t => t.VehicleId == request.VehicleId && t.Status == TicketStatus.Active);
            if (activeTicket != null)
                throw new InvalidOperationException($"Xe {vehicle.LicensePlate} đang trong bãi (vé #{activeTicket.Id})");

            // Kiểm tra bảng giá
            var priceRule = await _unitOfWork.Repository<PriceRule>().GetByIdAsync(request.PriceRuleId);
            if (priceRule == null || !priceRule.IsActive)
                throw new InvalidOperationException("Bảng giá không hợp lệ hoặc đã ngừng áp dụng");

            // Tạo vé gửi xe với mã duy nhất
            var ticket = new ParkingTicket
            {
                TicketCode = GenerateTicketCode(),
                VehicleId = request.VehicleId,
                PriceRuleId = request.PriceRuleId,
                CheckedInByUserId = staffUserId,
                CheckInTime = DateTime.UtcNow,
                Status = TicketStatus.Active,
                Note = request.Note,
                CreatedAt = DateTime.UtcNow
            };

            await _unitOfWork.Repository<ParkingTicket>().AddAsync(ticket);

            // Ghi log
            await _unitOfWork.Repository<EntryExitLog>().AddAsync(new EntryExitLog
            {
                EntityType = "Vehicle",
                EntityId = vehicle.Id,
                Action = "CheckIn",
                Timestamp = ticket.CheckInTime,
                Description = $"Xe {vehicle.LicensePlate} vào bãi - Vé: {ticket.TicketCode}",
                PerformedByUserId = staffUserId,
                CreatedAt = DateTime.UtcNow
            });

            await _unitOfWork.SaveChangesAsync();

            // Load navigation properties để trả về response đầy đủ
            return await BuildTicketResponseAsync(ticket.Id);
        }

        public async Task<ParkingTicketResponse> CheckOutAsync(CheckOutRequest request, int staffUserId)
        {
            var ticket = await _unitOfWork.Repository<ParkingTicket>().GetByIdAsync(request.TicketId);
            if (ticket == null)
                throw new InvalidOperationException("Vé không tồn tại");

            if (ticket.Status != TicketStatus.Active)
                throw new InvalidOperationException("Vé này không còn hiệu lực (đã thanh toán hoặc bị huỷ)");

            var priceRule = await _unitOfWork.Repository<PriceRule>().GetByIdAsync(ticket.PriceRuleId);
            if (priceRule == null)
                throw new InvalidOperationException("Không tìm thấy bảng giá cho vé này");

            // Tính phí gửi xe
            ticket.CheckOutTime = DateTime.UtcNow;
            ticket.Fee = CalculateFee(priceRule, ticket.CheckInTime, ticket.CheckOutTime.Value);
            ticket.Status = TicketStatus.Completed;
            ticket.CheckedOutByUserId = staffUserId;
            ticket.Note = request.Note ?? ticket.Note;
            ticket.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Repository<ParkingTicket>().Update(ticket);

            // Tạo bản ghi thanh toán
            var paymentMethod = NormalizePaymentMethod(request.PaymentMethod);
            var payment = new Payment
            {
                ParkingTicketId = ticket.Id,
                Amount = ticket.Fee.Value,
                PaidAt = DateTime.UtcNow,
                PaymentMethod = paymentMethod,
                CreatedAt = DateTime.UtcNow
            };
            await _unitOfWork.Repository<Payment>().AddAsync(payment);

            // Ghi log
            var vehicle = await _unitOfWork.Repository<Vehicle>().GetByIdAsync(ticket.VehicleId);
            await _unitOfWork.Repository<EntryExitLog>().AddAsync(new EntryExitLog
            {
                EntityType = "Vehicle",
                EntityId = ticket.VehicleId,
                Action = "CheckOut",
                Timestamp = ticket.CheckOutTime.Value,
                Description = $"Xe {vehicle?.LicensePlate} ra bãi - Phí: {ticket.Fee:N0} VND",
                PerformedByUserId = staffUserId,
                CreatedAt = DateTime.UtcNow
            });

            await _unitOfWork.SaveChangesAsync();
            return await BuildTicketResponseAsync(ticket.Id);
        }

        public async Task<IEnumerable<ParkingTicketResponse>> GetActiveTicketsAsync()
        {
            var tickets = await _unitOfWork.Repository<ParkingTicket>()
                .FindAsync(t => t.Status == TicketStatus.Active);

            var result = new List<ParkingTicketResponse>();
            foreach (var ticket in tickets)
                result.Add(await BuildTicketResponseAsync(ticket.Id));

            return result;
        }

        public async Task<IEnumerable<ParkingTicketResponse>> GetHistoryAsync(DateTime? from, DateTime? to)
        {
            var fromDate = from ?? DateTime.UtcNow.AddDays(-30);
            var toDate = to ?? DateTime.UtcNow;

            var tickets = await _unitOfWork.Repository<ParkingTicket>()
                .FindAsync(t => t.CheckInTime >= fromDate && t.CheckInTime <= toDate);

            var result = new List<ParkingTicketResponse>();
            foreach (var ticket in tickets.OrderByDescending(t => t.CheckInTime))
                result.Add(await BuildTicketResponseAsync(ticket.Id));

            return result;
        }

        public async Task<ParkingTicketResponse?> GetByIdAsync(int id)
        {
            var ticket = await _unitOfWork.Repository<ParkingTicket>().GetByIdAsync(id);
            if (ticket == null) return null;
            return await BuildTicketResponseAsync(id);
        }

        /// <summary>Allowed payment codes stored in DB: Cash, Card, Transfer.</summary>
        private static string NormalizePaymentMethod(string? raw)
        {
            if (string.IsNullOrWhiteSpace(raw)) return "Cash";
            var m = raw.Trim();
            foreach (var allowed in new[] { "Cash", "Card", "Transfer" })
            {
                if (string.Equals(m, allowed, StringComparison.OrdinalIgnoreCase))
                    return allowed;
            }

            throw new InvalidOperationException("Phương thức thanh toán không hợp lệ. Chọn: Cash, Card hoặc Transfer.");
        }

        /// <summary>
        /// Tính phí gửi xe dựa trên bảng giá và thời gian
        /// </summary>
        private static decimal CalculateFee(PriceRule rule, DateTime checkIn, DateTime checkOut)
        {
            if (rule.PricingType == PricingType.PerEntry)
            {
                // Tính theo lượt - phí cố định
                return rule.Price;
            }
            else
            {
                // Tính theo giờ - làm tròn lên
                var duration = checkOut - checkIn;
                var hours = Math.Ceiling(duration.TotalHours);
                if (hours < 1) hours = 1; // Tối thiểu 1 giờ
                return rule.Price * (decimal)hours;
            }
        }

        /// <summary>
        /// Tạo mã vé duy nhất theo định dạng: PT + YYMMdd + số ngẫu nhiên
        /// </summary>
        private static string GenerateTicketCode()
        {
            return $"PT{DateTime.UtcNow:yyMMdd}{new Random().Next(1000, 9999)}";
        }

        /// <summary>
        /// Build response đầy đủ thông tin cho vé gửi xe
        /// </summary>
        private async Task<ParkingTicketResponse> BuildTicketResponseAsync(int ticketId)
        {
            var ticket = await _unitOfWork.Repository<ParkingTicket>().GetByIdAsync(ticketId);
            if (ticket == null) throw new InvalidOperationException("Không tìm thấy vé");

            var vehicle = await _unitOfWork.Repository<Vehicle>().GetByIdAsync(ticket.VehicleId);
            var vehicleType = vehicle != null
                ? await _unitOfWork.Repository<VehicleType>().GetByIdAsync(vehicle.VehicleTypeId)
                : null;
            var priceRule = await _unitOfWork.Repository<PriceRule>().GetByIdAsync(ticket.PriceRuleId);
            var checkedInBy = await _unitOfWork.Repository<User>().GetByIdAsync(ticket.CheckedInByUserId);
            User? checkedOutBy = ticket.CheckedOutByUserId.HasValue
                ? await _unitOfWork.Repository<User>().GetByIdAsync(ticket.CheckedOutByUserId.Value)
                : null;

            // Gán navigation để AutoMapper hoạt động
            if (vehicle != null) vehicle.VehicleType = vehicleType!;
            ticket.Vehicle = vehicle!;
            ticket.PriceRule = priceRule!;
            ticket.CheckedInByUser = checkedInBy!;
            ticket.CheckedOutByUser = checkedOutBy;

            return _mapper.Map<ParkingTicketResponse>(ticket);
        }
    }
}
