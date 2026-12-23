// MODEL: only the shape of the data. No logic, no API calls.

// Same shape as ProductDto in the API (Core/DTOs/Products/ProductDto.cs).
// categoryId and categoryName come from L2: until ProductDto has them, the API leaves them out.
export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  createdAt: string;
  updatedAt: string | null;
  categoryId?: number;
  categoryName?: string;
}

// What we send to POST /api/products.
// Same shape as CreateProductDto in the API (Core/DTOs/Products/CreateProductDto.cs).
export interface CreateProduct {
  name: string;
  description: string | null;
  price: number;
  stock: number;
  categoryId: number;
}

// What we send to PUT /api/products/{id}.
// Same shape as UpdateProductDto in the API (Core/DTOs/Products/UpdateProductDto.cs).
export interface UpdateProduct {
  name: string;
  description: string | null;
  price: number;
  stock: number;
  categoryId: number;
}
