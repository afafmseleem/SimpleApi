using Core.DTOs.Categories;
using Core.Entities;
using Core.Interfaces.Repository;
using Core.Interfaces.Service;

namespace Service.Services;

public class CategoryService(ICategoryRepository repository) : ICategoryService
{
    public async Task<IEnumerable<CategoryDto>> GetAllAsync()
    {
        var categories = await repository.GetAllAsync();
        return categories.Select(ToDto).ToList();
    }

    public async Task<CategoryDto?> GetByIdAsync(int id)
    {
        var category = await repository.GetByIdAsync(id);
        return category is null ? null : ToDto(category);
    }

    public async Task<CategoryDto> CreateAsync(CreateCategoryDto dto)
    {
        var category = new Category
        {
            Name = dto.Name,
            Description = dto.Description   
        };

        await repository.AddAsync(category);

        return ToDto(category);
    }

    public async Task<CategoryDto?> UpdateAsync(int id, UpdateCategoryDto dto)
    {
        var category = await repository.GetByIdAsync(id);
        if (category is null) return null;

        category.Name = dto.Name;
        category.Description = dto.Description;

        await repository.UpdateAsync(category);

        return ToDto(category);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var category = await repository.GetByIdAsync(id);
        if (category is null) return false;

        await repository.DeleteAsync(category);

        return true;
    }

    private static CategoryDto ToDto(Category c) =>
        new(c.Id, c.Name, c.Description, c.CreatedAt);
}
