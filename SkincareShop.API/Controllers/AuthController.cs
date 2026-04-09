using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkincareShop.Application.DTOs.Auth;
using SkincareShop.Application.Interfaces;

namespace SkincareShop.API.Controllers;

public class AuthController(IAuthService authService) : BaseApiController
{
    [HttpPost("register")]
    public async Task<IActionResult> Register(
        [FromBody] RegisterDto dto, CancellationToken ct) =>
        HandleResult(await authService.RegisterAsync(dto, ct));

    [HttpPost("login")]
    public async Task<IActionResult> Login(
        [FromBody] LoginDto dto, CancellationToken ct) =>
        HandleResult(await authService.LoginAsync(dto, ct));

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh(
        [FromBody] string refreshToken, CancellationToken ct) =>
        HandleResult(await authService.RefreshTokenAsync(refreshToken, ct));

    [Authorize]
    [HttpPost("revoke")]
    public async Task<IActionResult> Revoke(CancellationToken ct)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value!;
        return HandleResult(await authService.RevokeTokenAsync(userId, ct));
    }

    [Authorize]
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(
        [FromBody] ChangePasswordDto dto, CancellationToken ct)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value!;
        return HandleResult(await authService.ChangePasswordAsync(userId, dto, ct));
    }
}