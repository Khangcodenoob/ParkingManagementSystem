using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using ParkingManagement.Application.Mappings;
using ParkingManagement.Infrastructure.Extensions;
using ParkingManagement.API.Middleware;
using ParkingManagement.API.Services;
using ParkingManagement.API.Swagger;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// =============================================
// 1. ĐĂNG KÝ CONTROLLERS
// =============================================
builder.Services.AddControllers();

// =============================================
// 2. SWAGGER / OPENAPI
// =============================================
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Parking Management System API",
        Version = "v1",
        Description = "API quản lý bãi đỗ xe - Hệ thống quản lý xe vào/ra, khách ra/vào và báo cáo doanh thu",
        Contact = new OpenApiContact { Name = "Dev Team", Email = "dev@parking.com" }
    });

    // Cấu hình JWT Bearer cho Swagger UI
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Nhập JWT token theo dạng: Bearer {token}"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });

    options.OperationFilter<AllowAnonymousOperationFilter>();
});

// =============================================
// 3. JWT AUTHENTICATION
// =============================================
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["SecretKey"] ?? throw new InvalidOperationException("JWT SecretKey is required");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
        ValidateIssuer = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidateAudience = true,
        ValidAudience = jwtSettings["Audience"],
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero  // Không cho phép sai lệch thời gian
    };

    // Trả về lỗi JSON thay vì redirect khi 401/403
    options.Events = new JwtBearerEvents
    {
        OnChallenge = context =>
        {
            context.HandleResponse();
            context.Response.StatusCode = 401;
            context.Response.ContentType = "application/json";
            return context.Response.WriteAsync("{\"success\":false,\"message\":\"Bạn chưa đăng nhập hoặc token không hợp lệ\"}");
        },
        OnForbidden = context =>
        {
            context.Response.StatusCode = 403;
            context.Response.ContentType = "application/json";
            return context.Response.WriteAsync("{\"success\":false,\"message\":\"Bạn không có quyền thực hiện thao tác này\"}");
        }
    };
});

builder.Services.AddAuthorization();

// =============================================
// 4. CORS
// =============================================
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// =============================================
// 5. AUTOMAPPER
// =============================================
builder.Services.AddAutoMapper(typeof(MappingProfile).Assembly);
builder.Services.AddScoped<ReportExcelExportService>();

// =============================================
// 6. INFRASTRUCTURE (DbContext, Repositories, Services)
// =============================================
builder.Services.AddInfrastructure(builder.Configuration);

// =============================================
// BUILD APP
// =============================================
var app = builder.Build();

var swaggerEnabled = app.Environment.IsDevelopment()
    || app.Configuration.GetValue<bool>("Swagger:Enabled");

// =============================================
// 7. MIDDLEWARE PIPELINE
// =============================================

// Global Exception Handler - phải đứng đầu tiên
app.UseMiddleware<GlobalExceptionMiddleware>();

if (swaggerEnabled)
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Parking Management API v1");
        // Standard URL: https://localhost:<port>/swagger
        c.RoutePrefix = "swagger";
    });
}

app.UseHttpsRedirection();
app.UseCors("AllowAll");
app.UseAuthentication();  // Phải trước UseAuthorization
app.UseAuthorization();
app.MapControllers();

// Tự động apply migration khi khởi động (Development mode)
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<ParkingManagement.Infrastructure.Data.AppDbContext>();
    // db.Database.Migrate(); // Bỏ comment để tự động migrate
}

app.Run();
