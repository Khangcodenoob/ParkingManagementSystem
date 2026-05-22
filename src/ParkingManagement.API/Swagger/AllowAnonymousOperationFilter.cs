using Microsoft.AspNetCore.Authorization;
using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace ParkingManagement.API.Swagger;

/// <summary>
/// Removes global Bearer security from operations marked [AllowAnonymous] so Swagger UI
/// does not show the lock icon on public endpoints (e.g. POST /api/auth/login).
/// </summary>
public sealed class AllowAnonymousOperationFilter : IOperationFilter
{
    public void Apply(OpenApiOperation operation, OperationFilterContext context)
    {
        var anonymous = context.ApiDescription.ActionDescriptor.EndpointMetadata
            .Any(m => m is IAllowAnonymous);
        if (anonymous)
            operation.Security = new List<OpenApiSecurityRequirement>();
    }
}
