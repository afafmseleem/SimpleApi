namespace Core.DTOs.Categories;

public record CategoryDto(
    int Id,
    string Name,
    string? Description,
    DateTime CreatedAt);
