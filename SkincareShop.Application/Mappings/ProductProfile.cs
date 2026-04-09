using AutoMapper;
using SkincareShop.Application.DTOs.Products;
using SkincareShop.Domain.Entities;
namespace SkincareShop.Application.Mappings;
public class ProductProfile : Profile
{
    public ProductProfile()
    {
        CreateMap<Product, ProductSummaryDto>()
            .ForMember(d => d.CategoryName, o => o.MapFrom(s => s.Category.Name))
            .ForMember(d => d.TotalStock, o => o.MapFrom(s =>
                s.Variants.Where(v => v.IsActive && !v.IsDeleted)
                           .Sum(v => v.StockQuantity)));
        CreateMap<Product, ProductDetailDto>()
            .ForMember(d => d.CategoryName, o => o.MapFrom(s => s.Category.Name));
        CreateMap<ProductVariant, ProductVariantDto>();
        CreateMap<ProductImage, ProductImageDto>();
        CreateMap<CreateProductDto, Product>()
            .ForMember(d => d.Slug, o => o.Ignore())
            .ForMember(d => d.Reviews, o => o.Ignore())
            .ForMember(d => d.Variants, o => o.Ignore())
            .ForMember(d => d.Images, o => o.Ignore());
        CreateMap<UpdateProductDto, Product>()
            .ForMember(d => d.Slug, o => o.Ignore())
            .ForMember(d => d.Reviews, o => o.Ignore())
            .ForMember(d => d.Variants, o => o.Ignore())
            .ForMember(d => d.Images, o => o.Ignore());
    }
}