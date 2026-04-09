using AutoMapper;
using SkincareShop.Application.DTOs.Orders;
using SkincareShop.Domain.Entities;

namespace SkincareShop.Application.Mappings;

public class OrderProfile : Profile
{
    public OrderProfile()
    {
        CreateMap<Order, OrderDto>();
        CreateMap<Order, OrderSummaryDto>()
            .ForMember(d => d.ItemCount, o => o.MapFrom(s => s.Items.Count));
        CreateMap<OrderItem, OrderItemDto>()
    .ForMember(d => d.ImageUrl, o => o.MapFrom(s => s.Product.MainImageUrl));
        CreateMap<Address, ShippingAddressDto>()
            .ConstructUsing(a => new ShippingAddressDto(
                a.FullName, a.Phone, a.Street, a.City, a.State, a.ZipCode, a.Country));
    }
}