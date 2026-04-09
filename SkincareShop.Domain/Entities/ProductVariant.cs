using SkincareShop.Domain.Common;

namespace SkincareShop.Domain.Entities;

public class ProductVariant : BaseEntity
{
    public int ProductId { get; set; }
    public string SKU { get; set; } = string.Empty;
    public string? Size { get; set; }
    public string? Scent { get; set; }
    public decimal? PriceOverride { get; set; }
    public int StockQuantity { get; set; }
    public string? ImageUrl { get; set; }
    public bool IsActive { get; set; } = true;

    public Product Product { get; set; } = null!;
}