using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkincareShop.Application.DTOs.Coupons;
using SkincareShop.Application.Interfaces;

namespace SkincareShop.API.Controllers;

public class CouponsController(ICouponService couponService) : BaseApiController
{
    [HttpPost("validate")]
    [Authorize]
    public async Task<IActionResult> Validate(
        [FromBody] ValidateCouponRequest request, CancellationToken ct)
    {
        var result = await couponService.ValidateCouponAsync(
            request.Code, request.OrderAmount, ct);
        return HandleResult(result);
    }

    [HttpGet]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> GetAll(CancellationToken ct) =>
        Ok(await couponService.GetAllAsync(ct));

    [HttpPost]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Create(
        [FromBody] CreateCouponDto dto, CancellationToken ct) =>
        HandleResult(await couponService.CreateAsync(dto, ct));

    [HttpPut("{id:int}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Update(
        int id, [FromBody] UpdateCouponDto dto, CancellationToken ct) =>
        HandleResult(await couponService.UpdateAsync(id, dto, ct));

    [HttpDelete("{id:int}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) =>
        HandleResult(await couponService.DeleteAsync(id, ct));
}

public record ValidateCouponRequest(string Code, decimal OrderAmount);