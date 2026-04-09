using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using SkincareShop.Application.Common;
using SkincareShop.Application.DTOs.Auth;
using SkincareShop.Application.Interfaces;
using SkincareShop.Domain.Entities;
using SkincareShop.Infrastructure.Settings;

namespace SkincareShop.Infrastructure.Services;

public class AuthService(
    UserManager<User> userManager,
    IOptions<JwtSettings> jwtOptions) : IAuthService
{
    private readonly JwtSettings _jwt = jwtOptions.Value;

    public async Task<Result<AuthResponseDto>> RegisterAsync(
        RegisterDto dto,
        CancellationToken ct = default)
    {
        if (await userManager.FindByEmailAsync(dto.Email) is not null)
            return Result<AuthResponseDto>.Conflict("Email is already registered.");

        var user = new User
        {
            UserName = dto.Email,
            Email = dto.Email,
            FirstName = dto.FirstName,
            LastName = dto.LastName
        };

        var result = await userManager.CreateAsync(user, dto.Password);
        if (!result.Succeeded)
            return Result<AuthResponseDto>.Failure(
                string.Join(", ", result.Errors.Select(e => e.Description)));

        await userManager.AddToRoleAsync(user, "User");
        return await BuildAuthResponseAsync(user);
    }

    public async Task<Result<AuthResponseDto>> LoginAsync(
        LoginDto dto,
        CancellationToken ct = default)
    {
        var user = await userManager.FindByEmailAsync(dto.Email);
        if (user is null || !await userManager.CheckPasswordAsync(user, dto.Password))
            return Result<AuthResponseDto>.Unauthorized("Invalid email or password.");

        if (user.IsDeleted)
            return Result<AuthResponseDto>.Unauthorized("This account has been deactivated.");

        return await BuildAuthResponseAsync(user);
    }

    public async Task<Result<AuthResponseDto>> RefreshTokenAsync(
        string refreshToken,
        CancellationToken ct = default)
    {
        var user = await userManager.Users
            .FirstOrDefaultAsync(u => u.RefreshToken == refreshToken, ct);

        if (user is null || user.RefreshTokenExpiresAt < DateTime.UtcNow)
            return Result<AuthResponseDto>.Unauthorized("Invalid or expired refresh token.");

        return await BuildAuthResponseAsync(user);
    }

    public async Task<Result<bool>> RevokeTokenAsync(
        string userId,
        CancellationToken ct = default)
    {
        var user = await userManager.FindByIdAsync(userId);
        if (user is null) return Result<bool>.NotFound();

        user.RefreshToken = null;
        user.RefreshTokenExpiresAt = null;
        await userManager.UpdateAsync(user);
        return Result<bool>.Success(true);
    }

    public async Task<Result<bool>> ChangePasswordAsync(
        string userId,
        ChangePasswordDto dto,
        CancellationToken ct = default)
    {
        var user = await userManager.FindByIdAsync(userId);
        if (user is null) return Result<bool>.NotFound();

        var result = await userManager.ChangePasswordAsync(
            user, dto.CurrentPassword, dto.NewPassword);

        if (!result.Succeeded)
            return Result<bool>.Failure(
                string.Join(", ", result.Errors.Select(e => e.Description)));

        return Result<bool>.Success(true);
    }

    private async Task<Result<AuthResponseDto>> BuildAuthResponseAsync(User user)
    {
        var roles = await userManager.GetRolesAsync(user);
        var accessToken = GenerateAccessToken(user, roles);
        var refreshToken = GenerateRefreshToken();

        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiresAt = DateTime.UtcNow.AddDays(_jwt.RefreshTokenExpiryDays);
        await userManager.UpdateAsync(user);

        var expiry = DateTime.UtcNow.AddMinutes(_jwt.ExpiryMinutes);

        return Result<AuthResponseDto>.Success(new AuthResponseDto(
            accessToken,
            refreshToken,
            expiry,
            new UserDto(
                user.Id,
                user.Email!,
                user.FirstName,
                user.LastName,
                user.ProfileImageUrl,
                roles)
        ));
    }

    private string GenerateAccessToken(User user, IList<string> roles)
    {
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id),
            new(ClaimTypes.Email, user.Email!),
            new(ClaimTypes.GivenName, user.FirstName),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.SecretKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _jwt.Issuer,
            audience: _jwt.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(_jwt.ExpiryMinutes),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string GenerateRefreshToken()
    {
        var bytes = new byte[64];
        RandomNumberGenerator.Fill(bytes);
        return Convert.ToBase64String(bytes);
    }
}