// MODEL: only the shape of the data. No logic, no API calls.

// Same shape as CategoryDto in the API (Core/DTOs/Categories/CategoryDto.cs).
export interface Category {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
}

// Same shape as CreateCategoryDto and UpdateCategoryDto in the API.
export interface CategoryInput {
  name: string;
  description: string | null;
}
