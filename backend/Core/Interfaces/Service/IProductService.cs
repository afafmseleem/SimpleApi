using Core.DTOs.Products;

namespace Core.Interfaces.Service;

public interface IProductService
{
    Task<IEnumerable<ProductDto>> GetAllAsync(string? search);
    Task<ProductDto?> GetByIdAsync(int id);
    Task<int> CreateAsync(CreateProductDto dto);
    Task<ProductDto?> UpdateAsync(int id, UpdateProductDto dto);
    Task<bool> DeleteAsync(int id);
    Task<IEnumerable<ProductDto>> GetByCategoryIdAsync(int categoryId);
}
