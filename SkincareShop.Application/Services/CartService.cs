using Microsoft.EntityFrameworkCore;
using SkincareShop.Application.Common;
using SkincareShop.Application.DTOs.Cart;
using SkincareShop.Application.Interfaces;
using SkincareShop.Domain.Entities;

namespace SkincareShop.Application.Services;

public class CartService(IUnitOfWork uow) : ICartService
{
    public async Task<Result<CartDto>> GetCartAsync(
        string userId,
        CancellationToken ct = default)
    {
        var cart = await GetOrCreateCartAsync(userId, ct);
        return Result<CartDto>.Success(MapCartToDto(cart));
    }

    public async Task<Result<CartDto>> AddItemAsync(
     string userId,
     AddCartItemDto dto,
     CancellationToken ct = default)
    {
        // Validate product exists
        var product = await uow.Products.GetByIdAsync(dto.ProductId, ct);
        if (product is null)
            return Result<CartDto>.Failure("Product not found.");

        // Only check variant stock if variant is specified
        if (dto.ProductVariantId.HasValue)
        {
            var variant = await uow.ProductVariants.GetByIdAsync(
                dto.ProductVariantId.Value, ct);
            if (variant is null)
                return Result<CartDto>.Failure("Product variant not found.");
            if (variant.StockQuantity < dto.Quantity)
                return Result<CartDto>.Failure("Insufficient stock available.");
        }

        var cart = await GetOrCreateCartAsync(userId, ct);

        // Check if same item already in cart
        var existingItem = cart.Items.FirstOrDefault(i =>
            i.ProductId == dto.ProductId &&
            i.ProductVariantId == dto.ProductVariantId);

        if (existingItem is not null)
        {
            existingItem.Quantity += dto.Quantity;
            uow.CartItems.Update(existingItem);
        }
        else
        {
            var item = new CartItem
            {
                CartId = cart.Id,
                ProductId = dto.ProductId,
                ProductVariantId = dto.ProductVariantId.HasValue
                    ? dto.ProductVariantId.Value
                    : null,
                Quantity = dto.Quantity
            };
            await uow.CartItems.AddAsync(item, ct);
        }

        await uow.SaveChangesAsync(ct);
        return await GetCartAsync(userId, ct);
    }

    public async Task<Result<CartDto>> UpdateItemQuantityAsync(
        string userId,
        int cartItemId,
        int quantity,
        CancellationToken ct = default)
    {
        var cart = await GetOrCreateCartAsync(userId, ct);
        var item = cart.Items.FirstOrDefault(i => i.Id == cartItemId);

        if (item is null)
            return Result<CartDto>.NotFound("Cart item not found.");

        if (quantity <= 0)
            uow.CartItems.Remove(item);
        else
        {
            item.Quantity = quantity;
            uow.CartItems.Update(item);
        }

        await uow.SaveChangesAsync(ct);
        return await GetCartAsync(userId, ct);
    }

    public async Task<Result<bool>> RemoveItemAsync(
        string userId,
        int cartItemId,
        CancellationToken ct = default)
    {
        var cart = await GetOrCreateCartAsync(userId, ct);
        var item = cart.Items.FirstOrDefault(i => i.Id == cartItemId);

        if (item is null)
            return Result<bool>.NotFound("Cart item not found.");

        uow.CartItems.Remove(item);
        await uow.SaveChangesAsync(ct);
        return Result<bool>.Success(true);
    }

    public async Task<Result<bool>> ClearCartAsync(
        string userId,
        CancellationToken ct = default)
    {
        var cart = await GetOrCreateCartAsync(userId, ct);
        foreach (var item in cart.Items)
            uow.CartItems.Remove(item);

        await uow.SaveChangesAsync(ct);
        return Result<bool>.Success(true);
    }

    private async Task<Cart> GetOrCreateCartAsync(string userId, CancellationToken ct)
    {
        var cart = await uow.Carts.Query()
            .Include(c => c.Items)
                .ThenInclude(i => i.Product)
            .Include(c => c.Items)
                .ThenInclude(i => i.Variant)
            .FirstOrDefaultAsync(c => c.UserId == userId, ct);

        if (cart is not null) return cart;

        cart = new Cart { UserId = userId };
        await uow.Carts.AddAsync(cart, ct);
        await uow.SaveChangesAsync(ct);
        return cart;
    }

    private static CartDto MapCartToDto(Cart cart)
    {
        var items = cart.Items.Select(i =>
        {
            var price = i.Variant?.PriceOverride ?? i.Product.BasePrice;
            var variantDesc = i.Variant is null ? null
                : $"{i.Variant.Size} / {i.Variant.Scent}".Trim(' ', '/');

            return new CartItemDto(
                i.Id,
                i.ProductId,
                i.Product.Name,
                i.Product.MainImageUrl,
                i.ProductVariantId,
                variantDesc,
                price,
                i.Quantity,
                price * i.Quantity,
                i.Variant?.StockQuantity ?? 0
            );
        }).ToList();

        return new CartDto(
            cart.Id,
            items,
            items.Sum(i => i.LineTotal),
            items.Sum(i => i.Quantity)
        );
    }
}