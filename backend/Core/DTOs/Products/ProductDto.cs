namespace Core.DTOs.Products;

public record ProductDto(
    int Id,
    string Name,
    string? Description,
    decimal Price,
    int Stock,
    int CategoryId,
    string? CategoryName,
    DateTime CreatedAt,
    DateTime? UpdatedAt
    );
