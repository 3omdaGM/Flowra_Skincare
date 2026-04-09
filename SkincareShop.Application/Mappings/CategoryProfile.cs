using AutoMapper;
using SkincareShop.Application.DTOs.Categories;
using SkincareShop.Domain.Entities;

namespace SkincareShop.Application.Mappings;

public class CategoryProfile : Profile
{
    public CategoryProfile()
    {
        CreateMap<Category, CategoryDto>();
        CreateMap<CreateCategoryDto, Category>()
            .ForMember(d => d.Slug, o => o.Ignore());
        CreateMap<UpdateCategoryDto, Category>()
            .ForMember(d => d.Slug, o => o.Ignore());
    }
}