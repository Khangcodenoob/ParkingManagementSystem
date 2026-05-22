using AutoMapper;
using ParkingManagement.Application.DTOs.Visitor;
using ParkingManagement.Application.Interfaces;
using ParkingManagement.Domain.Entities;
using ParkingManagement.Domain.Enums;
using ParkingManagement.Domain.Interfaces;

namespace ParkingManagement.Application.Services
{
    public class VisitorService : IVisitorService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public VisitorService(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<VisitorResponse> CheckInAsync(VisitorCheckInRequest request, int staffUserId)
        {
            var visitor = new Visitor
            {
                FullName = request.FullName,
                PhoneNumber = request.PhoneNumber,
                IdCardNumber = request.IdCardNumber,
                Purpose = request.Purpose,
                CheckInTime = DateTime.UtcNow,
                Status = VisitorStatus.Inside,
                Note = request.Note,
                RegisteredByUserId = staffUserId,
                CreatedAt = DateTime.UtcNow
            };
            await _unitOfWork.Repository<Visitor>().AddAsync(visitor);
            await _unitOfWork.Repository<EntryExitLog>().AddAsync(new EntryExitLog
            {
                EntityType = "Visitor", EntityId = 0, Action = "CheckIn",
                Timestamp = visitor.CheckInTime,
                Description = $"Khách {visitor.FullName} ({visitor.IdCardNumber}) vào",
                PerformedByUserId = staffUserId, CreatedAt = DateTime.UtcNow
            });
            await _unitOfWork.SaveChangesAsync();
            var user = await _unitOfWork.Repository<User>().GetByIdAsync(staffUserId);
            visitor.RegisteredByUser = user!;
            return _mapper.Map<VisitorResponse>(visitor);
        }

        public async Task<VisitorResponse> CheckOutAsync(int visitorId, int staffUserId)
        {
            var visitor = await _unitOfWork.Repository<Visitor>().GetByIdAsync(visitorId);
            if (visitor == null) throw new InvalidOperationException("Khách không tồn tại");
            if (visitor.Status == VisitorStatus.Left) throw new InvalidOperationException("Khách đã ra về trước đó");

            visitor.CheckOutTime = DateTime.UtcNow;
            visitor.Status = VisitorStatus.Left;
            visitor.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Repository<Visitor>().Update(visitor);
            await _unitOfWork.Repository<EntryExitLog>().AddAsync(new EntryExitLog
            {
                EntityType = "Visitor", EntityId = visitor.Id, Action = "CheckOut",
                Timestamp = visitor.CheckOutTime.Value,
                Description = $"Khách {visitor.FullName} ra về",
                PerformedByUserId = staffUserId, CreatedAt = DateTime.UtcNow
            });
            await _unitOfWork.SaveChangesAsync();
            var user = await _unitOfWork.Repository<User>().GetByIdAsync(visitor.RegisteredByUserId);
            visitor.RegisteredByUser = user!;
            return _mapper.Map<VisitorResponse>(visitor);
        }

        public async Task<IEnumerable<VisitorResponse>> GetAllAsync()
        {
            var visitors = await _unitOfWork.Repository<Visitor>().GetAllAsync();
            return await MapVisitorsAsync(visitors);
        }

        public async Task<IEnumerable<VisitorResponse>> GetHistoryAsync(DateTime? from, DateTime? to)
        {
            var fromDate = from ?? DateTime.UtcNow.AddDays(-30);
            var toDate = to ?? DateTime.UtcNow;
            var visitors = await _unitOfWork.Repository<Visitor>()
                .FindAsync(v => v.CheckInTime >= fromDate && v.CheckInTime <= toDate);
            return await MapVisitorsAsync(visitors.OrderByDescending(v => v.CheckInTime));
        }

        public async Task<VisitorResponse?> GetByIdAsync(int id)
        {
            var visitor = await _unitOfWork.Repository<Visitor>().GetByIdAsync(id);
            if (visitor == null) return null;
            var user = await _unitOfWork.Repository<User>().GetByIdAsync(visitor.RegisteredByUserId);
            visitor.RegisteredByUser = user!;
            return _mapper.Map<VisitorResponse>(visitor);
        }

        private async Task<IEnumerable<VisitorResponse>> MapVisitorsAsync(IEnumerable<Visitor> visitors)
        {
            var result = new List<VisitorResponse>();
            foreach (var v in visitors)
            {
                var user = await _unitOfWork.Repository<User>().GetByIdAsync(v.RegisteredByUserId);
                v.RegisteredByUser = user!;
                result.Add(_mapper.Map<VisitorResponse>(v));
            }
            return result;
        }
    }
}
