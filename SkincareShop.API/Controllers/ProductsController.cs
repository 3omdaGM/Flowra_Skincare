using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkincareShop.Application.DTOs.Products;
using SkincareShop.Application.Interfaces;

namespace SkincareShop.API.Controllers;

public class ProductsController(IProductService productService) : BaseApiController
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] ProductQueryDto query, CancellationToken ct) =>
        Ok(await productService.GetProductsAsync(query, ct));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct) =>
        HandleResult(await productService.GetByIdAsync(id, ct));

    [HttpGet("slug/{slug}")]
    public async Task<IActionResult> GetBySlug(string slug, CancellationToken ct) =>
        HandleResult(await productService.GetBySlugAsync(slug, ct));

    [HttpGet("featured")]
    public async Task<IActionResult> GetFeatured(
        [FromQuery] int count = 8, CancellationToken ct = default) =>
        Ok(await productService.GetFeaturedAsync(count, ct));

    [HttpPost]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Create(
        [FromBody] CreateProductDto dto, CancellationToken ct) =>
        HandleResult(await productService.CreateAsync(dto, ct));

    [HttpPut("{id:int}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Update(
        int id, [FromBody] UpdateProductDto dto, CancellationToken ct) =>
        HandleResult(await productService.UpdateAsync(id, dto, ct));

    [HttpDelete("{id:int}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) =>
        HandleResult(await productService.DeleteAsync(id, ct));

    // ✅ NEW: Variant endpoints
    [HttpPost("{id:int}/variants")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> AddVariant(
        int id, [FromBody] CreateVariantDto dto, CancellationToken ct) =>
        HandleResult(await productService.AddVariantAsync(id, dto, ct));

    [HttpPut("{id:int}/variants/{variantId:int}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> UpdateVariant(
        int id, int variantId, [FromBody] UpdateVariantDto dto, CancellationToken ct) =>
        HandleResult(await productService.UpdateVariantAsync(id, variantId, dto, ct));

    [HttpDelete("{id:int}/variants/{variantId:int}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> DeleteVariant(
        int id, int variantId, CancellationToken ct) =>
        HandleResult(await productService.DeleteVariantAsync(id, variantId, ct));
}