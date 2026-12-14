import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Category, CategoryInput } from '../models/category';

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

  // POST /api/categories
  create(input: CategoryInput): Promise<Category> {
    return firstValueFrom(this.http.post<Category>(this.baseUrl, input));
  }

  // PUT /api/categories/{id}
  update(id: number, input: CategoryInput): Promise<Category> {
    return firstValueFrom(this.http.put<Category>(`${this.baseUrl}/${id}`, input));
  }

  // DELETE /api/categories/{id}
  delete(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.baseUrl}/${id}`));
  }
}
