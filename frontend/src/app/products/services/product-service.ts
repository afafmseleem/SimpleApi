import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { CreateProduct, Product, UpdateProduct } from '../models/product';

// SERVICE: the only place that calls the API. Components ask it for data.
// Talks to ProductsController in the API.
// "/api/..." goes to the .NET API through proxy.conf.json.
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/products';

  // GET /api/products
  // The list lives in signals: value(), isLoading(), error(). Call reload() to fetch it again.
  readonly products = httpResource<Product[]>(() => this.baseUrl);

  // POST /api/products
  // The API sends back the new product, with its id.
  create(input: CreateProduct) {
    return this.http.post<Product>(this.baseUrl, input);
  }

  // PUT /api/products/{id}
  // The API sends back the product after the change.
  update(id: number, input: UpdateProduct) {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, input);
  }

  // DELETE /api/products/{id}
  // Nothing happens until someone calls .subscribe() on it.
  delete(id: number) {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
