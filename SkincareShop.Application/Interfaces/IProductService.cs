using SkincareShop.Application.Common;
using SkincareShop.Application.DTOs.Products;

namespace SkincareShop.Application.Interfaces;

public interface IProductService
{
    Task<PagedResult<ProductSummaryDto>> GetProductsAsync(ProductQueryDto query, CancellationToken ct = default);
    Task<Result<ProductDetailDto>> GetByIdAsync(int id, CancellationToken ct = default);
    Task<Result<ProductDetailDto>> GetBySlugAsync(string slug, CancellationToken ct = default);
    Task<Result<ProductDetailDto>> CreateAsync(CreateProductDto dto, CancellationToken ct = default);
    Task<Result<ProductDetailDto>> UpdateAsync(int id, UpdateProductDto dto, CancellationToken ct = default);
    Task<Result<bool>> DeleteAsync(int id, CancellationToken ct = default);
    Task<IEnumerable<ProductSummaryDto>> GetFeaturedAsync(int count = 8, CancellationToken ct = default);

    Task<Result<ProductVariantDto>> AddVariantAsync(int productId, CreateVariantDto dto, CancellationToken ct = default);
    Task<Result<ProductVariantDto>> UpdateVariantAsync(int productId, int variantId, UpdateVariantDto dto, CancellationToken ct = default);
    Task<Result<bool>> DeleteVariantAsync(int productId, int variantId, CancellationToken ct = default);
}