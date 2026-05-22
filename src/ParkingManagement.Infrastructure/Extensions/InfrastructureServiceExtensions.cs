using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using ParkingManagement.Application.Interfaces;
using ParkingManagement.Application.Services;
using ParkingManagement.Domain.Interfaces;
using ParkingManagement.Infrastructure.Data;
using ParkingManagement.Infrastructure.Services;
using ParkingManagement.Infrastructure.UnitOfWork;

namespace ParkingManagement.Infrastructure.Extensions
{
    /// <summary>
    /// Extension method để đăng ký tất cả Infrastructure services vào DI Container
    /// </summary>
    public static class InfrastructureServiceExtensions
    {
        public static IServiceCollection AddInfrastructure(
            this IServiceCollection services,
            IConfiguration configuration)
        {
            // Đăng ký DbContext với SQL Server
            services.AddDbContext<AppDbContext>(options =>
                options.UseSqlServer(
                    configuration.GetConnectionString("DefaultConnection"),
                    b => b.MigrationsAssembly("ParkingManagement.Infrastructure")
                ));

            // Đăng ký Unit of Work
            services.AddScoped<IUnitOfWork, UnitOfWork.UnitOfWork>();

            // Đăng ký JWT Service
            services.AddScoped<IJwtService, JwtService>();

            // Đăng ký Application Services
            services.AddScoped<IAuthService, AuthService>();
            services.AddScoped<IVehicleService, VehicleService>();
            services.AddScoped<IParkingService, ParkingService>();
            services.AddScoped<IVisitorService, VisitorService>();
            services.AddScoped<IPriceRuleService, PriceRuleService>();
            services.AddScoped<IReportService, ReportService>();
            services.AddScoped<IUserAdminService, UserAdminService>();
            services.AddScoped<IPaymentQueryService, PaymentQueryService>();
            services.AddScoped<IOperationalAlertService, OperationalAlertService>();

            return services;
        }
    }
}
