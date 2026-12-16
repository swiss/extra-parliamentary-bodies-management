using Bk.APG.Business.Policies;
using Bk.APG.CrossCutting.Configuration;

namespace Bk.APG.Api.Extensions;

public static class AuthorizationServiceCollectionExtensions
{
    public static IServiceCollection AddApgAuthorizationPolicies(this IServiceCollection services, AuthorizationOptions authorizationOptions)
    {
        ArgumentNullException.ThrowIfNull(authorizationOptions);

        return services.AddAuthorization(options =>
        {
            options.AddPolicy(APGPolicies.RequireAllowRole, p => p.RequireRole(authorizationOptions.Allow));
            options.AddPolicy(APGPolicies.RequireObserverRole, p => p.RequireRole(authorizationOptions.Observer));
            options.AddPolicy(APGPolicies.RequireDepartmentRole, p => p.RequireRole(authorizationOptions.Department));
            options.AddPolicy(APGPolicies.RequireOfficeRole, p => p.RequireRole(authorizationOptions.Office));
            options.AddPolicy(APGPolicies.RequireSecretariatRole, p => p.RequireRole(authorizationOptions.Secretariat));
            options.AddPolicy(APGPolicies.RequireAdminRole, p => p.RequireRole(authorizationOptions.Admin));
            options.AddPolicy(APGPolicies.RequireAdminDepartmentOfficeOrSecretariatRole, p => p.RequireRole(authorizationOptions.Admin, authorizationOptions.Secretariat, authorizationOptions.Department, authorizationOptions.Office));
            options.AddPolicy(APGPolicies.RequireAdminDepartmentRole, p => p.RequireRole(authorizationOptions.Admin, authorizationOptions.Department));
        });
    }
}
