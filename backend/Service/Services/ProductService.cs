using Core.DTOs.Products;
using Core.Entities;
using Core.Interfaces.Repository;
using Core.Interfaces.Service;

namespace Service.Services;

public class ProductService(IProductRepository repository) : IProductService
{
    public async Task<IEnumerable<ProductDto>> GetAllAsync()
    {
        var products = await repository.GetAllAsync();
        return products.Select(ToDto).ToList();
    }

    public async Task<ProductDto?> GetByIdAsync(int id)
    {
        var product = await repository.GetByIdAsync(id);
        return product is null ? null : ToDto(product);
    }

    public async Task<ProductDto> CreateAsync(CreateProductDto dto)
    {
        var product = new Product
        {
            Name = dto.Name,
            Description = dto.Description,
            Price = dto.Price,
            Stock = dto.Stock,
            CreatedAt = DateTime.UtcNow,
            CategoryId = dto.CategoryId
        };

        await repository.AddAsync(product);

       var addedProduct = await repository.GetByIdAsync(product.Id);
       return ToDto(addedProduct ?? product);
    }

    public async Task<ProductDto?> UpdateAsync(int id, UpdateProductDto dto)
    {
        var product = await repository.GetByIdAsync(id);
        if (product is null) return null;

        product.Name = dto.Name;
        product.Description = dto.Description;
        product.Price = dto.Price;
        product.Stock = dto.Stock;
        product.UpdatedAt = DateTime.UtcNow;
        product.CategoryId = dto.CategoryId;

        await repository.UpdateAsync(product);

        var updatedProduct = await repository.GetByIdAsync(product.Id);
        return updatedProduct is null ? null : ToDto(updatedProduct);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var product = await repository.GetByIdAsync(id);
        if (product is null) return false;

        await repository.DeleteAsync(product);

        return true;
    }

    private static ProductDto ToDto(Product p) =>
        new(p.Id, p.Name, p.Description, p.Price, p.Stock, p.CategoryId, p.Category?.Name, p.CreatedAt, p.UpdatedAt);
}
