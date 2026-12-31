using Core.Entities;

namespace Core.Interfaces.Repository;

public interface IProductRepository
{
    Task<IEnumerable<Product>> GetAllAsync(string? search); Task<Product?> GetByIdAsync(int id);
    Task AddAsync(Product product);
    Task UpdateAsync(Product product);
    Task DeleteAsync(Product product);
    Task<IEnumerable<Product>> GetByCategoryIdAsync(int categoryId);
}
