using AutoMapper;
using ParkingManagement.Application.DTOs.PriceRule;
using ParkingManagement.Application.DTOs.Parking;
using ParkingManagement.Application.DTOs.Vehicle;
using ParkingManagement.Application.DTOs.Visitor;
using ParkingManagement.Domain.Entities;
using ParkingManagement.Domain.Enums;

namespace ParkingManagement.Application.Mappings
{
    /// <summary>
    /// Cấu hình AutoMapper - ánh xạ giữa Entity và DTO
    /// </summary>
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // ========== VEHICLE ==========
            CreateMap<Vehicle, VehicleResponse>()
                .ForMember(dest => dest.VehicleTypeName,
                    opt => opt.MapFrom(src => src.VehicleType != null ? src.VehicleType.Name : string.Empty))
                .ForMember(dest => dest.VehicleCategory,
                    opt => opt.MapFrom(src => src.VehicleType != null
                        ? src.VehicleType.Category.ToString()
                        : string.Empty));
            CreateMap<VehicleRequest, Vehicle>();

            // ========== PARKING TICKET ==========
            CreateMap<ParkingTicket, ParkingTicketResponse>()
                .ForMember(dest => dest.LicensePlate,
                    opt => opt.MapFrom(src => src.Vehicle != null ? src.Vehicle.LicensePlate : string.Empty))
                .ForMember(dest => dest.OwnerName,
                    opt => opt.MapFrom(src => src.Vehicle != null ? src.Vehicle.OwnerName : string.Empty))
                .ForMember(dest => dest.VehicleTypeName,
                    opt => opt.MapFrom(src => src.Vehicle != null && src.Vehicle.VehicleType != null
                        ? src.Vehicle.VehicleType.Name : string.Empty))
                .ForMember(dest => dest.PriceRuleName,
                    opt => opt.MapFrom(src => src.PriceRule != null ? src.PriceRule.Name : string.Empty))
                .ForMember(dest => dest.PriceRuleAmount,
                    opt => opt.MapFrom(src => src.PriceRule != null ? src.PriceRule.Price : 0))
                .ForMember(dest => dest.PricingType,
                    opt => opt.MapFrom(src => src.PriceRule != null
                        ? src.PriceRule.PricingType.ToString() : string.Empty))
                .ForMember(dest => dest.CheckedInByName,
                    opt => opt.MapFrom(src => src.CheckedInByUser != null
                        ? src.CheckedInByUser.FullName : string.Empty))
                .ForMember(dest => dest.CheckedOutByName,
                    opt => opt.MapFrom(src => src.CheckedOutByUser != null
                        ? src.CheckedOutByUser.FullName : null))
                .ForMember(dest => dest.Status,
                    opt => opt.MapFrom(src => src.Status.ToString()));

            // ========== VISITOR ==========
            CreateMap<Visitor, VisitorResponse>()
                .ForMember(dest => dest.RegisteredByName,
                    opt => opt.MapFrom(src => src.RegisteredByUser != null
                        ? src.RegisteredByUser.FullName : string.Empty))
                .ForMember(dest => dest.Status,
                    opt => opt.MapFrom(src => src.Status.ToString()));

            // ========== PRICE RULE ==========
            CreateMap<PriceRule, PriceRuleResponse>()
                .ForMember(dest => dest.VehicleTypeName,
                    opt => opt.MapFrom(src => src.VehicleType != null ? src.VehicleType.Name : string.Empty))
                .ForMember(dest => dest.VehicleCategory,
                    opt => opt.MapFrom(src => src.VehicleType != null
                        ? src.VehicleType.Category.ToString() : string.Empty))
                .ForMember(dest => dest.PricingType,
                    opt => opt.MapFrom(src => src.PricingType.ToString()));
            CreateMap<PriceRuleRequest, PriceRule>();
        }
    }
}
