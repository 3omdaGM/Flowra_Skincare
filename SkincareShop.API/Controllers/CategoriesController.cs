using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkincareShop.Application.Common;
using SkincareShop.Application.DTOs.Categories;
using SkincareShop.Application.Interfaces;
using SkincareShop.Domain.Entities;

namespace SkincareShop.API.Controllers;

public class CategoriesController(IUnitOfWork uow, IMapper mapper) : BaseApiController
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var categories = await uow.Categories.GetAllAsync(ct);
        return Ok(mapper.Map<IEnumerable<CategoryDto>>(categories));
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        var category = await uow.Categories.GetByIdAsync(id, ct);
        if (category is null)
            return NotFound(new { message = "Category not found." });
        return Ok(mapper.Map<CategoryDto>(category));
    }

    [HttpPost]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Create(
        [FromBody] CreateCategoryDto dto, CancellationToken ct)
    {
        var category = mapper.Map<Category>(dto);
        category.Slug = dto.Name.ToLower().Trim().Replace(" ", "-");
        await uow.Categories.AddAsync(category, ct);
        await uow.SaveChangesAsync(ct);
        return Ok(mapper.Map<CategoryDto>(category));
    }

    [HttpPut("{id:int}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Update(
        int id, [FromBody] UpdateCategoryDto dto, CancellationToken ct)
    {
        var category = await uow.Categories.GetByIdAsync(id, ct);
        if (category is null)
            return NotFound(new { message = "Category not found." });

        mapper.Map(dto, category);
        category.Slug = dto.Name.ToLower().Trim().Replace(" ", "-");
        category.UpdatedAt = DateTime.UtcNow;
        uow.Categories.Update(category);
        await uow.SaveChangesAsync(ct);
        return Ok(mapper.Map<CategoryDto>(category));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var category = await uow.Categories.GetByIdAsync(id, ct);
        if (category is null)
            return NotFound(new { message = "Category not found." });

        category.IsDeleted = true;
        category.DeletedAt = DateTime.UtcNow;
        uow.Categories.Update(category);
        await uow.SaveChangesAsync(ct);
        return Ok(new { message = "Category deleted." });
    }
}