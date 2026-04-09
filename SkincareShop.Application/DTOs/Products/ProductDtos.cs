namespace SkincareShop.Application.DTOs.Products;
public record ProductQueryDto
{
    public string? Search { get; init; }
    public int? CategoryId { get; init; }
    public decimal? MinPrice { get; init; }
    public decimal? MaxPrice { get; init; }
    public string? SortBy { get; init; }
    public bool? IsFeatured { get; init; }
    public int PageNumber { get; init; } = 1;
    public int PageSize { get; init; } = 12;
}
public record ProductSummaryDto
{
    public int Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Slug { get; init; } = string.Empty;
    public string? ShortDescription { get; init; }
    public decimal BasePrice { get; init; }
    public string? MainImageUrl { get; init; }
    public string CategoryName { get; init; } = string.Empty;
    public double? AverageRating { get; init; }
    public int ReviewCount { get; init; }
    public bool IsActive { get; init; }
    public int TotalStock { get; init; }
}
public record ProductDetailDto
{
    public int Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Slug { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public string? ShortDescription { get; init; }
    public decimal BasePrice { get; init; }
    public string? MainImageUrl { get; init; }
    public int CategoryId { get; init; }
    public string CategoryName { get; init; } = string.Empty;
    public bool IsFeatured { get; init; }
    public double? AverageRating { get; init; }
    public int ReviewCount { get; init; }
    public IEnumerable<ProductVariantDto> Variants { get; init; } = [];
    public IEnumerable<ProductImageDto> Images { get; init; } = [];
}
public record ProductVariantDto(
    int Id,
    string SKU,
    string? Size,
    string? Scent,
    decimal? PriceOverride,
    int StockQuantity,
    string? ImageUrl,
    bool IsActive
);
public record ProductImageDto(int Id, string ImageUrl, bool IsPrimary, int SortOrder);
public record CreateProductDto(
    string Name,
    string Description,
    string? ShortDescription,
    decimal BasePrice,
    int CategoryId,
    bool IsFeatured,
    string? MainImageUrl
);
public record UpdateProductDto(
    string Name,
    string Description,
    string? ShortDescription,
    decimal BasePrice,
    int CategoryId,
    bool IsFeatured,
    bool IsActive,
    string? MainImageUrl
);

public record CreateVariantDto(
    string SKU,
    string? Size,
    string? Scent,
    decimal? PriceOverride,
    int StockQuantity,
    string? ImageUrl
);

public record UpdateVariantDto(
    string SKU,
    string? Size,
    string? Scent,
    decimal? PriceOverride,
    int StockQuantity,
    string? ImageUrl,
    bool IsActive
);