import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormField, form, maxLength, required } from '@angular/forms/signals';
import { Category } from '../../models/category';
import { CategoryService } from '../../services/category-service';

// COMPONENT: the page the user sees (.html + .css).
// It gets its data from CategoryService, never from the API directly.
@Component({
  selector: 'app-categories-page',
  imports: [DatePipe, DecimalPipe, FormField],
  templateUrl: './categories-page.html',
  styleUrl: './categories-page.css',
})
export class CategoriesPage {
  private readonly categoryService = inject(CategoryService);

  // The list from GET /api/categories, with value(), isLoading() and error().
  protected readonly categories = this.categoryService.categories;

  // ---------- Form (Add + Edit) ----------

  // What the user types in the form. Starts empty.
  private readonly formData = signal({ name: '', description: '' });

  // The form, built on formData. Same rules as CreateCategoryDto and UpdateCategoryDto in the API.
  protected readonly categoryForm = form(this.formData, (category) => {
    required(category.name, { message: 'Name is required.' });
    maxLength(category.name, 100, { message: 'Name can be at most 100 characters.' });
    maxLength(category.description, 200, { message: 'Description can be at most 200 characters.' });
  });

  // null = the form adds a new category.
  // A number = the form edits the category with that id.
  protected readonly editingId = signal<number | null>(null);

  // True while the form is being sent to the API.
  protected readonly saving = signal(false);

  // Edit button in a row: put that category in the form.
  protected startEdit(category: Category): void {
    this.editingId.set(category.id);
    this.categoryForm().reset({ name: category.name, description: category.description ?? '' });
  }

  // Cancel button, and after saving: back to an empty Add form.
  protected clearForm(): void {
    this.editingId.set(null);
    this.categoryForm().reset({ name: '', description: '' });
  }

  // Form button (Add or Save): send the form to the API, then empty it and load the list again.
  protected saveCategory(event: Event): void {
    event.preventDefault(); // stop the browser from reloading the page
    if (this.categoryForm().invalid()) return;

    const { name, description } = this.formData();
    const input = { name: name.trim(), description: description.trim() || null };
    const id = this.editingId();

    // No id → POST (add a new one). An id → PUT (update that one).
    const request =
      id === null ? this.categoryService.create(input) : this.categoryService.update(id, input);

    this.saving.set(true); // start: lock the button

    request.subscribe({
      next: () => {
        this.saving.set(false); // done: unlock
        this.clearForm();
        this.categories.reload();
      },
      error: () => {
        this.saving.set(false); // failed: unlock so the user can try again
        alert('Could not save this category. Maybe the name already exists.');
      },
    });
  }

  // ---------- Products of one category ----------

  // The category whose products are open in the dialog, or null if the dialog is closed.
  protected readonly viewedCategory = signal<Category | null>(null);

  // The list from GET /api/categories/{id}/products.
  // Nothing is requested while viewedCategory is null.
  protected readonly categoryProducts = this.categoryService.productsOf(
    () => this.viewedCategory()?.id,
  );

  // The <dialog #productsDialog> in the .html file.
  private readonly productsDialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('productsDialog');

  // Products button in a row: choose the category (this starts the request), then open the dialog.
  protected showProducts(category: Category): void {
    this.viewedCategory.set(category);
    this.productsDialog().nativeElement.showModal();
  }

  // ---------- Delete ----------

  // The id of the category being deleted right now, or null if none.
  // Its Delete button is disabled while this holds its id.
  protected readonly deletingId = signal<number | null>(null);

  // Delete button: ask first, then delete, then load the list again.
  protected deleteCategory(category: Category): void {
    const sure = confirm(`Delete "${category.name}"? Its products will be deleted too.`);
    if (!sure) return;

    this.deletingId.set(category.id); // start: lock the button

    this.categoryService.delete(category.id).subscribe({
      next: () => {
        this.deletingId.set(null); // done: unlock
        // If the form was editing this category, it is gone now: empty the form.
        if (this.editingId() === category.id) this.clearForm();
        this.categories.reload();
      },
      error: () => {
        this.deletingId.set(null); // failed: unlock so the user can try again
        alert('Could not delete this category.');
      },
    });
  }
}
