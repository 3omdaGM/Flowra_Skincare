using SkincareShop.Domain.Enums;

namespace SkincareShop.Application.DTOs.Coupons;

public record CouponValidationDto(
    bool IsValid,
    string? ErrorMessage,
    decimal DiscountAmount,
    string? Description
);

public record CouponDto(
    int Id,
    string Code,
    string? Description,
    DiscountType DiscountType,
    decimal DiscountValue,
    decimal? MinimumOrderAmount,
    decimal? MaxDiscountAmount,
    int? UsageLimit,
    int UsageCount,
    DateTime? ExpiresAt,
    bool IsActive
);

public record CreateCouponDto(
    string Code,
    string? Description,
    DiscountType DiscountType,
    decimal DiscountValue,
    decimal? MinimumOrderAmount,
    decimal? MaxDiscountAmount,
    int? UsageLimit,
    DateTime? ExpiresAt
);

public record UpdateCouponDto(
    string? Description,
    decimal? DiscountValue,
    decimal? MinimumOrderAmount,
    decimal? MaxDiscountAmount,
    int? UsageLimit,
    DateTime? ExpiresAt,
    bool IsActive
);