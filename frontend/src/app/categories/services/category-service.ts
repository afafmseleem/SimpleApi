import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Product } from '../../products/models/product';
import { Category, CreateCategory, UpdateCategory } from '../models/category';

// SERVICE: the only place that calls the API. Components ask it for data.
// Talks to CategoriesController in the API.
// "/api/..." goes to the .NET API through proxy.conf.json.
@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/categories';

  // GET /api/categories
  // The list lives in signals: value(), isLoading(), error(). Call reload() to fetch it again.
  readonly categories = httpResource<Category[]>(() => this.baseUrl);

  // GET /api/categories/{id}/products
  // categoryId is a function, so the request runs again each time the id changes.
  // No id (undefined) → no request at all.
  productsOf(categoryId: () => number | undefined) {
    return httpResource<Product[]>(() => {
      const id = categoryId();
      return id === undefined ? undefined : `${this.baseUrl}/${id}/products`;
    });
  }

  // POST /api/categories
  // The API sends back the new category, with its id.
  create(input: CreateCategory) {
    return this.http.post<Category>(this.baseUrl, input);
  }

  // PUT /api/categories/{id}
  // The API sends back the category after the change.
  update(id: number, input: UpdateCategory) {
    return this.http.put<Category>(`${this.baseUrl}/${id}`, input);
  }

  // DELETE /api/categories/{id}
  // Nothing happens until someone calls .subscribe() on it.
  delete(id: number) {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
