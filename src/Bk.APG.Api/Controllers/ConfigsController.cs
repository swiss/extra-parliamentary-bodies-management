using Bk.APG.Business.Dtos;
using Bk.APG.Business.Policies;
using Bk.APG.CrossCutting.Configuration;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace Bk.APG.Api.Controllers;

[ApiController]
[Route("api/configs")]
public class ConfigsController : ControllerBase
{
    // Anonymous, because the frontend needs the Keycloak settings before the user can sign in.
    [HttpGet("frontend")]
    [AllowAnonymous]
    public Task<ActionResult> GetFrontendOptions([FromServices] IOptions<FrontendOptions> frontendOptions)
    {
        ArgumentNullException.ThrowIfNull(frontendOptions);

        return Task.FromResult<ActionResult>(Ok(frontendOptions.Value));
    }

    [HttpGet("froala")]
    [Authorize(Policy = APGPolicies.RequireAllowRole)]
    public ActionResult<FroalaConfigDto> GetFroalaConfig([FromServices] IOptions<FroalaOptions> froalaOptions)
    {
        ArgumentNullException.ThrowIfNull(froalaOptions);

        return Ok(new FroalaConfigDto { Key = froalaOptions.Value.FroalaKey });
    }
}
