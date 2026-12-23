// MODEL: only the shape of the data. No logic, no API calls.

// Same shape as CategoryDto in the API (Core/DTOs/Categories/CategoryDto.cs).
export interface Category {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
}

// What we send to POST /api/categories.
// Same shape as CreateCategoryDto in the API (Core/DTOs/Categories/CreateCategoryDto.cs).
export interface CreateCategory {
  name: string;
  description: string | null;
}
