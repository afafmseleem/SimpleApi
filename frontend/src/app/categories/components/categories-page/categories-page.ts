import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormField, form, maxLength, required } from '@angular/forms/signals';
import { Category } from '../../models/category';
import { CategoryService } from '../../services/category-service';

// COMPONENT: the page the user sees (.html + .css).
// It gets its data from CategoryService, never from the API directly.
@Component({
  selector: 'app-categories-page',
  imports: [DatePipe, FormField],
  templateUrl: './categories-page.html',
  styleUrl: './categories-page.css',
})
export class CategoriesPage {
  private readonly categoryService = inject(CategoryService);

  // The list from GET /api/categories, with value(), isLoading() and error().
  protected readonly categories = this.categoryService.categories;

  // ---------- Add ----------

  // What the user types in the Add form. Starts empty.
  private readonly newCategory = signal({ name: '', description: '' });

  // The Add form, built on newCategory. Same rules as CreateCategoryDto in the API.
  protected readonly addForm = form(this.newCategory, (category) => {
    required(category.name, { message: 'Name is required.' });
    maxLength(category.name, 100, { message: 'Name can be at most 100 characters.' });
    maxLength(category.description, 200, { message: 'Description can be at most 200 characters.' });
  });

  // True while the new category is being sent to the API.
  protected readonly saving = signal(false);

  // Add button: send the form to the API, then empty the form and load the list again.
  protected addCategory(event: Event): void {
    event.preventDefault(); // stop the browser from reloading the page
    if (this.addForm().invalid()) return;

    const { name, description } = this.newCategory();
    this.saving.set(true); // start: lock the button

    this.categoryService
      .create({ name: name.trim(), description: description.trim() || null })
      .subscribe({
        next: () => {
          this.saving.set(false); // done: unlock
          this.addForm().reset({ name: '', description: '' }); // empty the form
          this.categories.reload();
        },
        error: () => {
          this.saving.set(false); // failed: unlock so the user can try again
          alert('Could not add this category. Maybe the name already exists.');
        },
      });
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
        this.categories.reload();
      },
      error: () => {
        this.deletingId.set(null); // failed: unlock so the user can try again
        alert('Could not delete this category.');
      },
    });
  }
}
