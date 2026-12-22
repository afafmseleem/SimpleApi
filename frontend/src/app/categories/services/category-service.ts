import { httpResource } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Category } from '../models/category';

// SERVICE: the only place that calls the API. Components ask it for data.
// Talks to CategoriesController in the API.
// "/api/..." goes to the .NET API through proxy.conf.json.
@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly baseUrl = '/api/categories';

  // GET /api/categories
  // The list lives in signals: value(), isLoading(), error(). Call reload() to fetch it again.
  readonly categories = httpResource<Category[]>(() => this.baseUrl);
}
