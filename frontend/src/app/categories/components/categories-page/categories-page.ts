import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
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

  // Delete button: ask first, then delete, then load the list again.
  protected deleteCategory(category: Category): void {
    const sure = confirm(`Delete "${category.name}"? Its products will be deleted too.`);
    if (!sure) return;

    this.categoryService.delete(category.id).subscribe({
      next: () => this.categories.reload(),
      error: () => alert('Could not delete this category.'),
    });
  }
}
