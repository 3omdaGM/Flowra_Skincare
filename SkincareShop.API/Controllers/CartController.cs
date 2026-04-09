using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkincareShop.Application.DTOs.Cart;
using SkincareShop.Application.Interfaces;

namespace SkincareShop.API.Controllers;

[Authorize]
public class CartController(ICartService cartService) : BaseApiController
{
    private string UserId =>
        User.FindFirst(ClaimTypes.NameIdentifier)?.Value!;

    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct) =>
        HandleResult(await cartService.GetCartAsync(UserId, ct));

    [HttpPost("items")]
    public async Task<IActionResult> AddItem(
        [FromBody] AddCartItemDto dto, CancellationToken ct) =>
        HandleResult(await cartService.AddItemAsync(UserId, dto, ct));

    [HttpPut("items/{cartItemId:int}")]
    public async Task<IActionResult> UpdateQuantity(
        int cartItemId, [FromQuery] int quantity, CancellationToken ct) =>
        HandleResult(await cartService.UpdateItemQuantityAsync(UserId, cartItemId, quantity, ct));

    [HttpDelete("items/{cartItemId:int}")]
    public async Task<IActionResult> RemoveItem(int cartItemId, CancellationToken ct) =>
        HandleResult(await cartService.RemoveItemAsync(UserId, cartItemId, ct));

    [HttpDelete]
    public async Task<IActionResult> Clear(CancellationToken ct) =>
        HandleResult(await cartService.ClearCartAsync(UserId, ct));
}