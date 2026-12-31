using Core.DTOs.Products;
using Core.Entities;
using Core.Interfaces.Repository;
using Core.Interfaces.Service;
using Core.Exceptions;

namespace Service.Services;

public class ProductService(IProductRepository productRepository, ICategoryRepository categoryRepository) : IProductService
{
    public async Task<IEnumerable<ProductDto>> GetAllAsync(string? search)
    {
        var products = await productRepository.GetAllAsync(search);
        return products.Select(ToDto).ToList();
    }

    public async Task<ProductDto?> GetByIdAsync(int id)
    {
        var product = await productRepository.GetByIdAsync(id);
        return product is null ? null : ToDto(product);
    }

    public async Task<int> CreateAsync(CreateProductDto dto)
    {
        if (!await categoryRepository.ExistsAsync(dto.CategoryId))
        {
            throw new CategoryNotFoundException($"Category with ID {dto.CategoryId} does not exist.");
        }
        var product = new Product
        {
            Name = dto.Name,
            Description = dto.Description,
            Price = dto.Price,
            Stock = dto.Stock,
            CreatedAt = DateTime.UtcNow,
            CategoryId = dto.CategoryId
        };

        await productRepository.AddAsync(product);

        return product.Id;
    }

    public async Task<ProductDto?> UpdateAsync(int id, UpdateProductDto dto)
    {
        var product = await productRepository.GetByIdAsync(id);
        if (product is null) return null;
        if (!await categoryRepository.ExistsAsync(dto.CategoryId))
        {
            throw new CategoryNotFoundException($"Category with ID {dto.CategoryId} does not exist.");
        }
        product.Name = dto.Name;
        product.Description = dto.Description;
        product.Price = dto.Price;
        product.Stock = dto.Stock;
        product.UpdatedAt = DateTime.UtcNow;
        product.CategoryId = dto.CategoryId;

        await productRepository.UpdateAsync(product);

        var updatedProduct = await productRepository.GetByIdAsync(product.Id);
        return ToDto(updatedProduct ?? product);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var product = await productRepository.GetByIdAsync(id);
        if (product is null) return false;

        await productRepository.DeleteAsync(product);

        return true;
    }

    public async Task<IEnumerable<ProductDto>> GetByCategoryIdAsync(int categoryId)
    {
        if (!await categoryRepository.ExistsAsync(categoryId))
        {
            throw new CategoryNotFoundException($"Category with ID {categoryId} does not exist.");
        }
        var products = await productRepository.GetByCategoryIdAsync(categoryId);
        return products.Select(ToDto).ToList();
    }
    private static ProductDto ToDto(Product p) =>
        new(p.Id, p.Name, p.Description, p.Price, p.Stock, p.CategoryId, p.Category?.Name, p.CreatedAt, p.UpdatedAt);
}
