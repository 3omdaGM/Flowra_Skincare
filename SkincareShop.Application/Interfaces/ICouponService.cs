using SkincareShop.Application.Common;
using SkincareShop.Application.DTOs.Coupons;

namespace SkincareShop.Application.Interfaces;

public interface ICouponService
{
    Task<Result<CouponValidationDto>> ValidateCouponAsync(string code, decimal orderAmount, CancellationToken ct = default);
    Task<Result<CouponDto>> CreateAsync(CreateCouponDto dto, CancellationToken ct = default);
    Task<Result<CouponDto>> UpdateAsync(int id, UpdateCouponDto dto, CancellationToken ct = default);
    Task<Result<bool>> DeleteAsync(int id, CancellationToken ct = default);
    Task<IEnumerable<CouponDto>> GetAllAsync(CancellationToken ct = default);
}