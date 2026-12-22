import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Category } from '../../models/category';
import { CategoryService } from '../../services/category-service';

// COMPONENT: the page the user sees (.html + .css).
// It gets its data from CategoryService, never from the API directly.
@Component({
  selector: 'app-categories-page',
  imports: [DatePipe],
  templateUrl: './categories-page.html',
  styleUrl: './categories-page.css',
})
export class CategoriesPage {
  private readonly categoryService = inject(CategoryService);

  // The list from GET /api/categories, with value(), isLoading() and error().
  protected readonly categories = this.categoryService.categories;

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
