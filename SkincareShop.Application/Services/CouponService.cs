using AutoMapper;
using SkincareShop.Application.Common;
using SkincareShop.Application.DTOs.Coupons;
using SkincareShop.Application.Interfaces;
using SkincareShop.Domain.Entities;
using SkincareShop.Domain.Enums;

namespace SkincareShop.Application.Services;

public class CouponService(IUnitOfWork uow, IMapper mapper) : ICouponService
{
    public async Task<Result<CouponValidationDto>> ValidateCouponAsync(
        string code,
        decimal orderAmount,
        CancellationToken ct = default)
    {
        var coupon = await uow.Coupons.FindAsync(
            c => c.Code == code.ToUpper(), ct);

        if (coupon is null)
            return Result<CouponValidationDto>.Success(
                new CouponValidationDto(false, "Coupon not found.", 0, null));

        if (!coupon.IsActive)
            return Result<CouponValidationDto>.Success(
                new CouponValidationDto(false, "This coupon is no longer active.", 0, null));

        if (coupon.ExpiresAt.HasValue && coupon.ExpiresAt.Value < DateTime.UtcNow)
            return Result<CouponValidationDto>.Success(
                new CouponValidationDto(false, "This coupon has expired.", 0, null));

        if (coupon.UsageLimit.HasValue && coupon.UsageCount >= coupon.UsageLimit.Value)
            return Result<CouponValidationDto>.Success(
                new CouponValidationDto(false, "This coupon has reached its usage limit.", 0, null));

        if (coupon.MinimumOrderAmount.HasValue && orderAmount < coupon.MinimumOrderAmount.Value)
            return Result<CouponValidationDto>.Success(
                new CouponValidationDto(false,
                    $"Minimum order of {coupon.MinimumOrderAmount:C} required.", 0, null));

        var discount = coupon.DiscountType == DiscountType.Percentage
            ? orderAmount * (coupon.DiscountValue / 100)
            : coupon.DiscountValue;

        if (coupon.MaxDiscountAmount.HasValue)
            discount = Math.Min(discount, coupon.MaxDiscountAmount.Value);

        return Result<CouponValidationDto>.Success(
            new CouponValidationDto(true, null, discount, coupon.Description));
    }

    public async Task<Result<CouponDto>> CreateAsync(
        CreateCouponDto dto,
        CancellationToken ct = default)
    {
        var exists = await uow.Coupons.ExistsAsync(
            c => c.Code == dto.Code.ToUpper(), ct);

        if (exists)
            return Result<CouponDto>.Conflict("A coupon with this code already exists.");

        var coupon = mapper.Map<Coupon>(dto);
        coupon.Code = coupon.Code.ToUpper();
        await uow.Coupons.AddAsync(coupon, ct);
        await uow.SaveChangesAsync(ct);

        return Result<CouponDto>.Success(mapper.Map<CouponDto>(coupon));
    }

    public async Task<Result<CouponDto>> UpdateAsync(
        int id,
        UpdateCouponDto dto,
        CancellationToken ct = default)
    {
        var coupon = await uow.Coupons.GetByIdAsync(id, ct);
        if (coupon is null) return Result<CouponDto>.NotFound();

        mapper.Map(dto, coupon);
        coupon.UpdatedAt = DateTime.UtcNow;
        uow.Coupons.Update(coupon);
        await uow.SaveChangesAsync(ct);

        return Result<CouponDto>.Success(mapper.Map<CouponDto>(coupon));
    }

    public async Task<Result<bool>> DeleteAsync(int id, CancellationToken ct = default)
    {
        var coupon = await uow.Coupons.GetByIdAsync(id, ct);
        if (coupon is null) return Result<bool>.NotFound();

        coupon.IsDeleted = true;
        uow.Coupons.Update(coupon);
        await uow.SaveChangesAsync(ct);
        return Result<bool>.Success(true);
    }

    public async Task<IEnumerable<CouponDto>> GetAllAsync(CancellationToken ct = default)
    {
        var coupons = await uow.Coupons.GetAllAsync(ct);
        return mapper.Map<IEnumerable<CouponDto>>(coupons);
    }
}