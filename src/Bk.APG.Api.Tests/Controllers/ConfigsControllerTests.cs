using System.Diagnostics;
using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Text.Json;
using Bk.APG.Api.Controllers;
using Bk.APG.Api.Extensions;
using Bk.APG.Business.Dtos;
using Bk.APG.CrossCutting.Configuration;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Swiss.FCh.Utils.Extensions;

namespace Bk.APG.Api.Tests.Controllers;

[TestFixture]
internal class ConfigsControllerTests
{
    private const string FroalaKey = "secret-froala-key";
    private const string TestScheme = "Test";
    private const string RolesHeader = "X-Test-Roles";
    private static readonly JsonSerializerOptions CamelCaseJson = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    private ServiceProvider _serviceProvider = null!;
    private ConfigsController _controller = null!;
    private RequestDelegate _pipeline = null!;

    [SetUp]
    public void SetUp()
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Frontend:FroalaKey"] = FroalaKey,
            })
            .Build();

        var services = new ServiceCollection();
        services.AddLogging();
        services.AddSingleton(_ => new DiagnosticListener("Test"));
        services.AddSingleton(Options.Create(CreateFrontendOptions()));
        services.AddValidatedOptions<FroalaOptions>(configuration, FroalaOptions.SectionKey);
        services.AddControllers().AddApplicationPart(typeof(ConfigsController).Assembly);
        services.AddAuthentication(TestScheme).AddScheme<AuthenticationSchemeOptions, HeaderRolesAuthenticationHandler>(TestScheme, null);
        services.AddApgAuthorizationPolicies(new AuthorizationOptions
        {
            Allow = "Allow",
            Admin = "Admin",
            Department = "Department",
            Office = "Office",
            Secretariat = "Secretariat",
            Observer = "Observer",
        });
        _serviceProvider = services.BuildServiceProvider();

        _controller = new ConfigsController();

        var app = new ApplicationBuilder(_serviceProvider);
        app.UseRouting();
        app.UseAuthentication();
        app.UseAuthorization();
        app.UseEndpoints(endpoints => endpoints.MapControllers());
        _pipeline = app.Build();
    }

    [TearDown]
    public async Task TearDown()
    {
        await _serviceProvider.DisposeAsync();
    }

    [Test]
    public async Task GetFrontendOptions_WithFroalaKeyConfigured_DoesNotExposeFroalaKey()
    {
        var result = await _controller.GetFrontendOptions(_serviceProvider.GetRequiredService<IOptions<FrontendOptions>>()) as OkObjectResult;

        Assert.That(result, Is.Not.Null);
        var json = JsonSerializer.Serialize(result!.Value, CamelCaseJson);
        using (Assert.EnterMultipleScope())
        {
            Assert.That(json, Does.Contain("\"keyCloakUrl\":\"https://keycloak.example\""));
            Assert.That(json, Does.Not.Contain("froalaKey"));
            Assert.That(json, Does.Not.Contain(FroalaKey));
        }
    }

    [Test]
    public void GetFroalaConfig_WithFrontendFroalaKeyConfigured_ReturnsFroalaKey()
    {
        var result = _controller.GetFroalaConfig(_serviceProvider.GetRequiredService<IOptions<FroalaOptions>>()).Result as OkObjectResult;

        using (Assert.EnterMultipleScope())
        {
            Assert.That(result, Is.Not.Null);
            Assert.That((result?.Value as FroalaConfigDto)?.Key, Is.EqualTo(FroalaKey));
        }
    }

    [Test]
    public async Task GetFrontendOptions_Anonymous_ReturnsOk()
    {
        var statusCode = await GetStatusCode("/api/configs/frontend", roles: null);

        Assert.That(statusCode, Is.EqualTo(StatusCodes.Status200OK));
    }

    [TestCase(null, StatusCodes.Status401Unauthorized)]
    [TestCase("Admin", StatusCodes.Status403Forbidden)]
    [TestCase("Allow", StatusCodes.Status200OK)]
    [TestCase("Allow,Observer", StatusCodes.Status200OK)]
    [TestCase("Allow,Admin", StatusCodes.Status200OK)]
    public async Task GetFroalaConfig_WithRoles_ReturnsStatusCode(string? roles, int expectedStatusCode)
    {
        var statusCode = await GetStatusCode("/api/configs/froala", roles);

        Assert.That(statusCode, Is.EqualTo(expectedStatusCode));
    }

    private async Task<int> GetStatusCode(string path, string? roles)
    {
        await using var scope = _serviceProvider.CreateAsyncScope();
        var context = new DefaultHttpContext { RequestServices = scope.ServiceProvider };
        context.Request.Method = HttpMethods.Get;
        context.Request.Path = path;
        context.Response.Body = new MemoryStream();
        if (roles is not null)
        {
            context.Request.Headers[RolesHeader] = roles;
        }

        await _pipeline(context);

        return context.Response.StatusCode;
    }

    private static FrontendOptions CreateFrontendOptions() => new()
    {
        IsProduction = false,
        KeyCloakUrl = "https://keycloak.example",
        KeyCloakClientId = "client",
        KeyCloakRedirectUrl = "https://app.example",
        KeyCloakRoleAllow = "Allow",
        KeyCloakRoleAdmin = "Admin",
        KeyCloakRoleDepartment = "Department",
        KeyCloakRoleOffice = "Office",
        KeyCloakRoleSecretariat = "Secretariat",
        KeyCloakRoleObserver = "Observer",
        EiamMyAccountUrl = "https://eiam.example",
        ManualUrl = "https://manual.example",
        EntityIds = null!,
        OpenDataStack = new OpenDataStackFrontendOptions { BaseUrl = "https://ods.example", InitialDashboardId = "1" },
    };

#pragma warning disable CA1812 // Instantiated by the authentication middleware
    private sealed class HeaderRolesAuthenticationHandler : AuthenticationHandler<AuthenticationSchemeOptions>
    {
        public HeaderRolesAuthenticationHandler(IOptionsMonitor<AuthenticationSchemeOptions> options, ILoggerFactory logger, UrlEncoder encoder)
            : base(options, logger, encoder)
        {
        }

        protected override Task<AuthenticateResult> HandleAuthenticateAsync()
        {
            if (!Request.Headers.TryGetValue(RolesHeader, out var roles))
            {
                return Task.FromResult(AuthenticateResult.NoResult());
            }

            var claims = roles.ToString().Split(',').Select(role => new Claim(ClaimTypes.Role, role));
            var principal = new ClaimsPrincipal(new ClaimsIdentity(claims, Scheme.Name));
            return Task.FromResult(AuthenticateResult.Success(new AuthenticationTicket(principal, Scheme.Name)));
        }
    }
#pragma warning restore CA1812
}
