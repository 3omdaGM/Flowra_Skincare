using Microsoft.AspNetCore.Mvc;
using SkincareShop.Application.Common;

namespace SkincareShop.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public abstract class BaseApiController : ControllerBase
{
    protected IActionResult HandleResult<T>(Result<T> result)
    {
        if (result.IsSuccess)
            return result.Data is null ? NoContent() : Ok(result.Data);

        return result.ErrorType switch
        {
            ResultErrorType.NotFound => NotFound(new { message = result.ErrorMessage }),
            ResultErrorType.Unauthorized => Unauthorized(new { message = result.ErrorMessage }),
            ResultErrorType.Forbidden => Forbid(),
            ResultErrorType.Conflict => Conflict(new { message = result.ErrorMessage }),
            _ => BadRequest(new { message = result.ErrorMessage })
        };
    }
}