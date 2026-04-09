using SkincareShop.Application.Common;
using SkincareShop.Application.DTOs.Orders;

namespace SkincareShop.Application.Interfaces;

public interface IOrderService
{
    Task<Result<OrderDto>> CreateOrderAsync(string userId, CreateOrderDto dto, CancellationToken ct = default);
    Task<Result<OrderDto>> GetOrderAsync(int id, string userId, CancellationToken ct = default);
    Task<PagedResult<OrderSummaryDto>> GetUserOrdersAsync(string userId, int page, int pageSize, CancellationToken ct = default);
    Task<PagedResult<OrderSummaryDto>> GetAllOrdersAsync(int page, int pageSize, CancellationToken ct = default);
    Task<Result<OrderDto>> UpdateStatusAsync(int id, UpdateOrderStatusDto dto, CancellationToken ct = default);
    Task<Result<bool>> CancelOrderAsync(int id, string userId, CancellationToken ct = default);
}