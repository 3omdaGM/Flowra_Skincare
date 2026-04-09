namespace SkincareShop.Application.DTOs.Categories;

public record CategoryDto(
    int Id,
    string Name,
    string Slug,
    string? Description,
    string? ImageUrl,
    int? ParentCategoryId,
    bool IsActive
);

public record CreateCategoryDto(
    string Name,
    string? Description,
    string? ImageUrl,
    int? ParentCategoryId
);

public record UpdateCategoryDto(
    string Name,
    string? Description,
    string? ImageUrl,
    int? ParentCategoryId,
    bool IsActive
);