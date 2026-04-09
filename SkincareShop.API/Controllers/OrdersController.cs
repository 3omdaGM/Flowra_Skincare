using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkincareShop.Application.DTOs.Orders;
using SkincareShop.Application.Interfaces;

namespace SkincareShop.API.Controllers;

[Authorize]
public class OrdersController(IOrderService orderService) : BaseApiController
{
    private string UserId =>
        User.FindFirst(ClaimTypes.NameIdentifier)?.Value!;

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateOrderDto dto, CancellationToken ct) =>
        HandleResult(await orderService.CreateOrderAsync(UserId, dto, ct));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct) =>
        HandleResult(await orderService.GetOrderAsync(id, UserId, ct));

    [HttpGet("my")]
    public async Task<IActionResult> GetMyOrders(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken ct = default) =>
        Ok(await orderService.GetUserOrdersAsync(UserId, page, pageSize, ct));

    [HttpGet]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default) =>
        Ok(await orderService.GetAllOrdersAsync(page, pageSize, ct));

    [HttpPut("{id:int}/status")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> UpdateStatus(
        int id, [FromBody] UpdateOrderStatusDto dto, CancellationToken ct) =>
        HandleResult(await orderService.UpdateStatusAsync(id, dto, ct));

    [HttpPost("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id, CancellationToken ct) =>
        HandleResult(await orderService.CancelOrderAsync(id, UserId, ct));
}