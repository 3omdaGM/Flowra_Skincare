using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SkincareShop.Application.Common;
using SkincareShop.Application.DTOs.Products;
using SkincareShop.Application.Interfaces;
using SkincareShop.Domain.Entities;

namespace SkincareShop.Application.Services;

public class ProductService(IUnitOfWork uow, IMapper mapper) : IProductService
{
    public async Task<PagedResult<ProductSummaryDto>> GetProductsAsync(
        ProductQueryDto query,
        CancellationToken ct = default)
    {
        var q = uow.Products.Query()
            .Include(p => p.Category)
            .Include(p => p.Variants)
            .Where(p => p.IsActive);

        if (!string.IsNullOrWhiteSpace(query.Search))
            q = q.Where(p => p.Name.Contains(query.Search) ||
                             p.Description.Contains(query.Search));

        if (query.CategoryId.HasValue)
            q = q.Where(p => p.CategoryId == query.CategoryId.Value);

        if (query.MinPrice.HasValue)
            q = q.Where(p => p.BasePrice >= query.MinPrice.Value);

        if (query.MaxPrice.HasValue)
            q = q.Where(p => p.BasePrice <= query.MaxPrice.Value);

        if (query.IsFeatured.HasValue)
            q = q.Where(p => p.IsFeatured == query.IsFeatured.Value);

        q = query.SortBy switch
        {
            "price_asc" => q.OrderBy(p => p.BasePrice),
            "price_desc" => q.OrderByDescending(p => p.BasePrice),
            _ => q.OrderByDescending(p => p.CreatedAt)
        };

        var totalCount = await q.CountAsync(ct);
        var items = await q
            .Skip((query.PageNumber - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync(ct);

        return new PagedResult<ProductSummaryDto>
        {
            Items = mapper.Map<IEnumerable<ProductSummaryDto>>(items),
            TotalCount = totalCount,
            PageNumber = query.PageNumber,
            PageSize = query.PageSize
        };
    }

    public async Task<Result<ProductDetailDto>> GetByIdAsync(
        int id,
        CancellationToken ct = default)
    {
        var product = await uow.Products.Query()
            .Include(p => p.Category)
            .Include(p => p.Variants.Where(v => v.IsActive))
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == id, ct);

        if (product is null)
            return Result<ProductDetailDto>.NotFound($"Product {id} not found.");

        return Result<ProductDetailDto>.Success(mapper.Map<ProductDetailDto>(product));
    }

    public async Task<Result<ProductDetailDto>> GetBySlugAsync(
        string slug,
        CancellationToken ct = default)
    {
        var product = await uow.Products.Query()
            .Include(p => p.Category)
            .Include(p => p.Variants.Where(v => v.IsActive))
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Slug == slug, ct);

        if (product is null)
            return Result<ProductDetailDto>.NotFound($"Product '{slug}' not found.");

        return Result<ProductDetailDto>.Success(mapper.Map<ProductDetailDto>(product));
    }

    public async Task<Result<ProductDetailDto>> CreateAsync(
        CreateProductDto dto,
        CancellationToken ct = default)
    {
        var slug = GenerateSlug(dto.Name);

        var slugExists = await uow.Products.ExistsAsync(p => p.Slug == slug, ct);
        if (slugExists)
            return Result<ProductDetailDto>.Conflict(
                "A product with a similar name already exists.");

        var product = mapper.Map<Product>(dto);
        product.Slug = slug;

        await uow.Products.AddAsync(product, ct);
        await uow.SaveChangesAsync(ct);

        return await GetByIdAsync(product.Id, ct);
    }

    public async Task<Result<ProductDetailDto>> UpdateAsync(
        int id,
        UpdateProductDto dto,
        CancellationToken ct = default)
    {
        var product = await uow.Products.GetByIdAsync(id, ct);
        if (product is null)
            return Result<ProductDetailDto>.NotFound();

        mapper.Map(dto, product);
        product.UpdatedAt = DateTime.UtcNow;
        uow.Products.Update(product);
        await uow.SaveChangesAsync(ct);

        return await GetByIdAsync(id, ct);
    }

    public async Task<Result<bool>> DeleteAsync(int id, CancellationToken ct = default)
    {
        var product = await uow.Products.GetByIdAsync(id, ct);
        if (product is null)
            return Result<bool>.NotFound();

        product.IsDeleted = true;
        product.DeletedAt = DateTime.UtcNow;
        uow.Products.Update(product);
        await uow.SaveChangesAsync(ct);

        return Result<bool>.Success(true);
    }

    public async Task<IEnumerable<ProductSummaryDto>> GetFeaturedAsync(
        int count = 8,
        CancellationToken ct = default)
    {
        var products = await uow.Products.Query()
            .Include(p => p.Category)
            .Include(p => p.Variants)
            .Where(p => p.IsFeatured && p.IsActive)
            .OrderByDescending(p => p.CreatedAt)
            .Take(count)
            .ToListAsync(ct);

        return mapper.Map<IEnumerable<ProductSummaryDto>>(products);
    }

    // ✅ Add variant to a product
    public async Task<Result<ProductVariantDto>> AddVariantAsync(
        int productId,
        CreateVariantDto dto,
        CancellationToken ct = default)
    {
        var product = await uow.Products.GetByIdAsync(productId, ct);
        if (product is null)
            return Result<ProductVariantDto>.NotFound($"Product {productId} not found.");

        var variant = new ProductVariant
        {
            ProductId = productId,
            SKU = dto.SKU,
            Size = dto.Size,
            Scent = dto.Scent,
            PriceOverride = dto.PriceOverride,
            StockQuantity = dto.StockQuantity,
            ImageUrl = dto.ImageUrl,
            IsActive = true,
        };

        await uow.ProductVariants.AddAsync(variant, ct);
        await uow.SaveChangesAsync(ct);

        return Result<ProductVariantDto>.Success(mapper.Map<ProductVariantDto>(variant));
    }

    // ✅ Update an existing variant
    public async Task<Result<ProductVariantDto>> UpdateVariantAsync(
        int productId,
        int variantId,
        UpdateVariantDto dto,
        CancellationToken ct = default)
    {
        var variant = await uow.ProductVariants.Query()
            .FirstOrDefaultAsync(v => v.Id == variantId && v.ProductId == productId, ct);

        if (variant is null)
            return Result<ProductVariantDto>.NotFound($"Variant {variantId} not found.");

        variant.SKU = dto.SKU;
        variant.Size = dto.Size;
        variant.Scent = dto.Scent;
        variant.PriceOverride = dto.PriceOverride;
        variant.StockQuantity = dto.StockQuantity;
        variant.ImageUrl = dto.ImageUrl;
        variant.IsActive = dto.IsActive;

        uow.ProductVariants.Update(variant);
        await uow.SaveChangesAsync(ct);

        return Result<ProductVariantDto>.Success(mapper.Map<ProductVariantDto>(variant));
    }

    // ✅ Delete a variant
    public async Task<Result<bool>> DeleteVariantAsync(
        int productId,
        int variantId,
        CancellationToken ct = default)
    {
        var variant = await uow.ProductVariants.Query()
            .FirstOrDefaultAsync(v => v.Id == variantId && v.ProductId == productId, ct);

        if (variant is null)
            return Result<bool>.NotFound($"Variant {variantId} not found.");

        variant.IsActive = false;
        uow.ProductVariants.Update(variant);
        await uow.SaveChangesAsync(ct);

        return Result<bool>.Success(true);
    }

    private static string GenerateSlug(string name) =>
        name.ToLower().Trim().Replace(" ", "-").Replace("'", "");
}