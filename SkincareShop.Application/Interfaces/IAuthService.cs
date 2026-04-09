using SkincareShop.Application.Common;
using SkincareShop.Application.DTOs.Auth;

namespace SkincareShop.Application.Interfaces;

public interface IAuthService
{
    Task<Result<AuthResponseDto>> RegisterAsync(RegisterDto dto, CancellationToken ct = default);
    Task<Result<AuthResponseDto>> LoginAsync(LoginDto dto, CancellationToken ct = default);
    Task<Result<AuthResponseDto>> RefreshTokenAsync(string refreshToken, CancellationToken ct = default);
    Task<Result<bool>> RevokeTokenAsync(string userId, CancellationToken ct = default);
    Task<Result<bool>> ChangePasswordAsync(string userId, ChangePasswordDto dto, CancellationToken ct = default);
}