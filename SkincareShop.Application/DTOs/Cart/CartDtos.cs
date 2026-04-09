namespace SkincareShop.Application.DTOs.Cart;

public record AddCartItemDto(int ProductId, int? ProductVariantId, int Quantity);

public record CartDto(
    int Id,
    IEnumerable<CartItemDto> Items,
    decimal SubTotal,
    int TotalItems
);

public record CartItemDto(
    int Id,
    int ProductId,
    string ProductName,
    string? MainImageUrl,
    int? ProductVariantId,
    string? VariantDescription,
    decimal UnitPrice,
    int Quantity,
    decimal LineTotal,
    int StockQuantity
);