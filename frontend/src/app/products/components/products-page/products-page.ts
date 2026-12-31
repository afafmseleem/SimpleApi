import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { FormField, debounce, form, max, maxLength, min, required } from '@angular/forms/signals';
import { Observable } from 'rxjs';
import { CategoryService } from '../../../categories/services/category-service';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product-service';

// What the form holds while the user types.
// price and stock are null while their box is empty.
// categoryId is text because a <select> gives back text; '' means "nothing picked yet".
interface ProductFormData {
  name: string;
  description: string;
  price: number | null;
  stock: number | null;
  categoryId: string;
}

const emptyForm: ProductFormData = {
  name: '',
  description: '',
  price: null,
  stock: null,
  categoryId: '',
};

// COMPONENT: the page the user sees (.html + .css).
// It gets its data from ProductService and CategoryService, never from the API directly.
@Component({
  selector: 'app-products-page',
  imports: [DecimalPipe, FormField],
  templateUrl: './products-page.html',
  styleUrl: './products-page.css',
})
export class ProductsPage {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);

  // The list from GET /api/categories, for the Category drop-down.
  protected readonly categories = this.categoryService.categories;

  // ---------- List + Search ----------

  // The text of the search box, after the user stops typing.
  private readonly searchText = signal('');

  // The search box. debounce = wait 300 ms after the last letter, then fill searchText.
  // So we send one request per word, not one per letter.
  protected readonly searchForm = form(this.searchText, (text) => debounce(text, 300));

  // The text we send to the API. A space before or after it does not start a new request.
  protected readonly search = computed(() => this.searchText().trim());

  // The list from GET /api/products?search=..., with value(), isLoading() and error().
  // It asks the API again by itself each time search() changes.
  protected readonly products = this.productService.productsMatching(this.search);

  // The rows on the screen. value() is empty while a new search is loading,
  // so we keep the old rows until the new ones arrive. Without this the table blinks.
  protected readonly rows = linkedSignal<Product[] | undefined, Product[] | undefined>({
    source: () => (this.products.hasValue() ? this.products.value() : undefined),
    computation: (newRows, previous) => newRows ?? previous?.value,
  });

  // ---------- Form (Add + Edit) ----------

  // What the user types in the form. Starts empty.
  private readonly formData = signal<ProductFormData>({ ...emptyForm });

  // The form, built on formData. Same rules as CreateProductDto and UpdateProductDto in the API.
  protected readonly productForm = form(this.formData, (product) => {
    required(product.name, { message: 'Name is required.' });
    maxLength(product.name, 100, { message: 'Name can be at most 100 characters.' });
    maxLength(product.description, 500, { message: 'Description can be at most 500 characters.' });

    required(product.price, { message: 'Price is required.' });
    min(product.price, 0, { message: 'Price cannot be less than 0.' });
    max(product.price, 1_000_000, { message: 'Price can be at most 1,000,000.' });

    required(product.stock, { message: 'Stock is required.' });
    min(product.stock, 0, { message: 'Stock cannot be less than 0.' });

    required(product.categoryId, { message: 'Pick a category.' });
  });

  // null = the form adds a new product.
  // A number = the form edits the product with that id.
  protected readonly editingId = signal<number | null>(null);

  // True while the form is being sent to the API.
  protected readonly saving = signal(false);

  // Edit button in a row: put that product in the form.
  protected startEdit(product: Product): void {
    this.editingId.set(product.id);
    this.productForm().reset({
      name: product.name,
      description: product.description ?? '',
      price: product.price,
      stock: product.stock,
      categoryId: String(product.categoryId),
    });
  }

  // Cancel button, and after saving: back to an empty Add form.
  protected clearForm(): void {
    this.editingId.set(null);
    this.productForm().reset({ ...emptyForm });
  }

  // Form button (Add or Save): send the form to the API, then empty it and load the list again.
  protected saveProduct(event: Event): void {
    event.preventDefault(); // stop the browser from reloading the page
    if (this.productForm().invalid()) return;

    const { name, description, price, stock, categoryId } = this.formData();
    const input = {
      name: name.trim(),
      description: description.trim() || null,
      price: price!, // "!" = not null here: required() already checked it
      stock: stock!,
      categoryId: Number(categoryId), // "2" → 2
    };
    const id = this.editingId();

    // No id → POST (add a new one). An id → PUT (update that one).
    // POST gives back a number (the new id), PUT gives back a Product.
    const request: Observable<number | Product> =
      id === null ? this.productService.create(input) : this.productService.update(id, input);

    this.saving.set(true); // start: lock the button

    request.subscribe({
      next: () => {
        this.saving.set(false); // done: unlock
        this.clearForm();
        this.products.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false); // failed: unlock so the user can try again
        // err.error is the body the API sent: { message: '...' }.
        // status 0 = we never reached the API, so there is no message from it.
        const apiMessage = err.status === 0 ? null : err.error?.message;
        // No message from the API → our own sentence.
        alert(apiMessage ?? 'Could not save this product.');
      },
    });
  }

  // ---------- Delete ----------

  // The id of the product being deleted right now, or null if none.
  // Its Delete button is disabled while this holds its id.
  protected readonly deletingId = signal<number | null>(null);

  // Delete button: ask first, then delete, then load the list again.
  protected deleteProduct(product: Product): void {
    const sure = confirm(`Delete "${product.name}"?`);
    if (!sure) return;

    this.deletingId.set(product.id); // start: lock the button

    this.productService.delete(product.id).subscribe({
      next: () => {
        this.deletingId.set(null); // done: unlock
        // If the form was editing this product, it is gone now: empty the form.
        if (this.editingId() === product.id) this.clearForm();
        this.products.reload();
      },
      error: () => {
        this.deletingId.set(null); // failed: unlock so the user can try again
        alert('Could not delete this product.');
      },
    });
  }
}
