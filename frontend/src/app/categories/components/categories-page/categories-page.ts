import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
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
}
