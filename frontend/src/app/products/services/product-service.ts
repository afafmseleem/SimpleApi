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

  // GET /api/products?search=...
  // search is a function, so the request runs again each time the text changes.
  // Empty text → no ?search= at all → the API sends every product.
  // "params" writes the text safely in the URL, even with & + # in it.
  productsMatching(search: () => string) {
    return httpResource<Product[]>(() => {
      const text = search();
      return { url: this.baseUrl, params: text ? { search: text } : undefined };
    });
  }

  // POST /api/products
  // The API sends back only the id of the new product.
  create(input: CreateProduct) {
    return this.http.post<number>(this.baseUrl, input);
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
