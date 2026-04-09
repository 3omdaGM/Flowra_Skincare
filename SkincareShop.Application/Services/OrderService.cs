using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SkincareShop.Application.Common;
using SkincareShop.Application.DTOs.Orders;
using SkincareShop.Application.Interfaces;
using SkincareShop.Domain.Entities;
using SkincareShop.Domain.Enums;

namespace SkincareShop.Application.Services;

public class OrderService(
    IUnitOfWork uow,
    IMapper mapper,
    ICouponService couponService) : IOrderService
{
    public async Task<Result<OrderDto>> CreateOrderAsync(
        string userId,
        CreateOrderDto dto,
        CancellationToken ct = default)
    {
        await uow.BeginTransactionAsync(ct);
        try
        {
            var cart = await uow.Carts.Query()
                .Include(c => c.Items)
                    .ThenInclude(i => i.Product)
                .Include(c => c.Items)
                    .ThenInclude(i => i.Variant)
                .FirstOrDefaultAsync(c => c.UserId == userId, ct);

            if (cart is null || !cart.Items.Any())
                return Result<OrderDto>.Failure("Your cart is empty.");

            // ✅ Create address inline from the DTO fields
            var address = new Address
            {
                UserId = userId,
                FullName = dto.ShippingAddress.FullName,
                Phone = dto.ShippingAddress.Phone,
                Street = dto.ShippingAddress.Street,
                Line1 = dto.ShippingAddress.Street,   // Line1 is required
                City = dto.ShippingAddress.City,
                State = dto.ShippingAddress.State ?? string.Empty,
                PostalCode = dto.ShippingAddress.ZipCode ?? string.Empty,
                ZipCode = dto.ShippingAddress.ZipCode ?? string.Empty,
                Country = dto.ShippingAddress.Country,
            };

            await uow.Addresses.AddAsync(address, ct);
            await uow.SaveChangesAsync(ct);
                
            var orderItems = new List<OrderItem>();
            decimal subTotal = 0;

            foreach (var cartItem in cart.Items)
            {
                var price = cartItem.Variant?.PriceOverride ?? cartItem.Product.BasePrice;
                var stock = cartItem.Variant?.StockQuantity ?? int.MaxValue;

                if (stock < cartItem.Quantity)
                    return Result<OrderDto>.Failure(
                        $"'{cartItem.Product.Name}' only has {stock} units in stock.");

                if (cartItem.Variant is not null)
                {
                    cartItem.Variant.StockQuantity -= cartItem.Quantity;
                    uow.ProductVariants.Update(cartItem.Variant);
                }

                var variantDesc = cartItem.Variant is null ? null
                    : $"{cartItem.Variant.Size} / {cartItem.Variant.Scent}".Trim(' ', '/');

                orderItems.Add(new OrderItem
                {
                    ProductId = cartItem.ProductId,
                    ProductVariantId = cartItem.ProductVariantId,
                    ProductName = cartItem.Product.Name,
                    VariantDescription = variantDesc,
                    UnitPrice = price,
                    Quantity = cartItem.Quantity
                });

                subTotal += price * cartItem.Quantity;
            }

            decimal discountAmount = 0;
            if (!string.IsNullOrWhiteSpace(dto.CouponCode))
            {
                var couponResult = await couponService.ValidateCouponAsync(
                    dto.CouponCode, subTotal, ct);

                if (!couponResult.Data!.IsValid)
                    return Result<OrderDto>.Failure(
                        couponResult.Data.ErrorMessage ?? "Invalid coupon.");

                discountAmount = couponResult.Data.DiscountAmount;

                var coupon = await uow.Coupons.FindAsync(
                    c => c.Code == dto.CouponCode.ToUpper(), ct);
                if (coupon is not null)
                {
                    coupon.UsageCount++;
                    uow.Coupons.Update(coupon);
                }
            }

            const decimal shippingCost = 5.99m;
            const decimal taxRate = 0.08m;
            var taxAmount = (subTotal - discountAmount) * taxRate;
            var totalAmount = subTotal - discountAmount + shippingCost + taxAmount;

            var order = new Order
            {
                UserId = userId,
                OrderNumber = GenerateOrderNumber(),
                Status = OrderStatus.Confirmed,
                SubTotal = subTotal,
                DiscountAmount = discountAmount,
                ShippingCost = shippingCost,
                TaxAmount = taxAmount,
                TotalAmount = totalAmount,
                CouponCode = dto.CouponCode?.ToUpper(),
                ShippingAddressId = address.Id, // ✅ use newly created address
                Notes = dto.Notes,
                Items = orderItems
            };

            await uow.Orders.AddAsync(order, ct);

            foreach (var item in cart.Items)
                uow.CartItems.Remove(item);

            await uow.SaveChangesAsync(ct);
            await uow.CommitTransactionAsync(ct);

            return await GetOrderAsync(order.Id, userId, ct);
        }
        catch
        {
            await uow.RollbackTransactionAsync(ct);
            throw;
        }
    }

    public async Task<Result<OrderDto>> GetOrderAsync(
        int id,
        string userId,
        CancellationToken ct = default)
    {
        var order = await uow.Orders.Query()
     .Include(o => o.Items)
         .ThenInclude(i => i.Product)
     .Include(o => o.ShippingAddress)
     .FirstOrDefaultAsync(o => o.Id == id && o.UserId == userId, ct);

        if (order is null)
            return Result<OrderDto>.NotFound($"Order {id} not found.");

        return Result<OrderDto>.Success(mapper.Map<OrderDto>(order));
    }

    public async Task<PagedResult<OrderSummaryDto>> GetUserOrdersAsync(
        string userId,
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var q = uow.Orders.Query()
            .Include(o => o.Items)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt);

        var total = await q.CountAsync(ct);
        var items = await q.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);

        return new PagedResult<OrderSummaryDto>
        {
            Items = mapper.Map<IEnumerable<OrderSummaryDto>>(items),
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };
    }

    public async Task<PagedResult<OrderSummaryDto>> GetAllOrdersAsync(
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var q = uow.Orders.Query()
            .Include(o => o.Items)
            .OrderByDescending(o => o.CreatedAt);

        var total = await q.CountAsync(ct);
        var items = await q.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);

        return new PagedResult<OrderSummaryDto>
        {
            Items = mapper.Map<IEnumerable<OrderSummaryDto>>(items),
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };
    }

    public async Task<Result<OrderDto>> UpdateStatusAsync(
        int id,
        UpdateOrderStatusDto dto,
        CancellationToken ct = default)
    {
        var order = await uow.Orders.GetByIdAsync(id, ct);
        if (order is null) return Result<OrderDto>.NotFound();

        order.Status = dto.Status;
        order.UpdatedAt = DateTime.UtcNow;

        if (dto.Status == OrderStatus.Shipped) order.ShippedAt = DateTime.UtcNow;
        if (dto.Status == OrderStatus.Delivered) order.DeliveredAt = DateTime.UtcNow;

        uow.Orders.Update(order);
        await uow.SaveChangesAsync(ct);

        return await GetOrderAsync(id, order.UserId, ct);
    }

    public async Task<Result<bool>> CancelOrderAsync(
        int id,
        string userId,
        CancellationToken ct = default)
    {
        var order = await uow.Orders.FindAsync(
            o => o.Id == id && o.UserId == userId, ct);

        if (order is null) return Result<bool>.NotFound();

        if (order.Status >= OrderStatus.Shipped)
            return Result<bool>.Failure(
                "Order cannot be cancelled after it has shipped.");

        order.Status = OrderStatus.Cancelled;
        order.UpdatedAt = DateTime.UtcNow;
        uow.Orders.Update(order);
        await uow.SaveChangesAsync(ct);

        return Result<bool>.Success(true);
    }

    private static string GenerateOrderNumber() =>
        $"ORD-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..6].ToUpper()}";
}