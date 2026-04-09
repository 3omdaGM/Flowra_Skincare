using SkincareShop.Application.Common;
using SkincareShop.Application.DTOs.Cart;

namespace SkincareShop.Application.Interfaces;

public interface ICartService
{
    Task<Result<CartDto>> GetCartAsync(string userId, CancellationToken ct = default);
    Task<Result<CartDto>> AddItemAsync(string userId, AddCartItemDto dto, CancellationToken ct = default);
    Task<Result<CartDto>> UpdateItemQuantityAsync(string userId, int cartItemId, int quantity, CancellationToken ct = default);
    Task<Result<bool>> RemoveItemAsync(string userId, int cartItemId, CancellationToken ct = default);
    Task<Result<bool>> ClearCartAsync(string userId, CancellationToken ct = default);
}