using SkincareShop.Domain.Enums;

namespace SkincareShop.Application.DTOs.Orders;

public record ShippingAddressDto(
    string FullName,
    string Phone,
    string Street,
    string City,
    string? State,
    string? ZipCode,
    string Country
);

public record CreateOrderDto(
    ShippingAddressDto ShippingAddress,
    string? CouponCode,
    string? Notes
);

public record UpdateOrderStatusDto(OrderStatus Status, string? Notes);

public record OrderDto
{
    public int Id { get; init; }
    public string OrderNumber { get; init; } = string.Empty;
    public OrderStatus Status { get; init; }
    public decimal SubTotal { get; init; }
    public decimal DiscountAmount { get; init; }
    public decimal ShippingCost { get; init; }
    public decimal TaxAmount { get; init; }
    public decimal TotalAmount { get; init; }
    public string? CouponCode { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime? ShippedAt { get; init; }
    public DateTime? DeliveredAt { get; init; }
    public ShippingAddressDto? ShippingAddress { get; init; }
    public IEnumerable<OrderItemDto> Items { get; init; } = [];
}

public record OrderSummaryDto
{
    public int Id { get; init; }
    public string OrderNumber { get; init; } = string.Empty;
    public OrderStatus Status { get; init; }
    public decimal TotalAmount { get; init; }
    public int ItemCount { get; init; }
    public DateTime CreatedAt { get; init; }
}

public record OrderItemDto
{
    public int Id { get; init; }
    public string ProductName { get; init; } = string.Empty;
    public string? VariantDescription { get; init; }
    public string? ImageUrl { get; init; }
    public decimal UnitPrice { get; init; }
    public int Quantity { get; init; }
    public decimal LineTotal { get; init; }
}