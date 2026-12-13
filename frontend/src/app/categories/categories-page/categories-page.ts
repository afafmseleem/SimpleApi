import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, maxLength, pattern, required } from '@angular/forms/signals';
import { Category, CategoryInput } from '../category';
import { CategoryService } from '../category-service';

// What the form holds while the user types.
interface CategoryFormModel {
  name: string;
  description: string;
}

const emptyForm: CategoryFormModel = { name: '', description: '' };

@Component({
  selector: 'app-categories-page',
  imports: [FormRoot, FormField, DatePipe],
  templateUrl: './categories-page.html',
  styleUrl: './categories-page.css',
})
export class CategoriesPage {
  private readonly categoryService = inject(CategoryService);

  // The list from GET /api/categories, with value(), isLoading() and error().
  protected readonly categories = this.categoryService.categories;

  // The category being edited, or null when the form adds a new one.
  protected readonly editing = signal<Category | null>(null);

  // An error from saving or deleting, shown above the list.
  protected readonly error = signal<string | null>(null);

  private readonly model = signal<CategoryFormModel>({ ...emptyForm });

  // Same rules as CreateCategoryDto and UpdateCategoryDto in the API.
  protected readonly categoryForm = form(
    this.model,
    (category) => {
      required(category.name, { message: 'Name is required.' });
      pattern(category.name, /\S/, { message: 'Name is required.' });
      maxLength(category.name, 100, { message: 'Name can be at most 100 characters.' });
      maxLength(category.description, 200, {
        message: 'Description can be at most 200 characters.',
      });
    },
    {
      submission: {
        // Runs only when the form is valid.
        action: () => this.save(),
        // Show every field's error when the user submits an invalid form.
        onInvalid: (field) => field().markAsTouched(),
      },
    },
  );

  protected startEdit(category: Category): void {
    this.editing.set(category);
    this.error.set(null);
    this.categoryForm().reset({ name: category.name, description: category.description ?? '' });
  }

  protected cancelEdit(): void {
    this.editing.set(null);
    this.categoryForm().reset({ ...emptyForm });
  }

  protected async remove(category: Category): Promise<void> {
    // The database deletes a category's products with it (cascade delete).
    const ok = confirm(
      `Delete "${category.name}"?\n\nAny products in this category will be deleted too.`,
    );
    if (!ok) return;

    this.error.set(null);
    try {
      await this.categoryService.delete(category.id);
      if (this.editing()?.id === category.id) this.cancelEdit();
    } catch (err) {
      this.error.set(this.describe(err, 'delete'));
    }
    this.categories.reload();
  }

  private async save(): Promise<void> {
    const { name, description } = this.model();
    const input: CategoryInput = { name: name.trim(), description: description.trim() || null };
    const current = this.editing();

    this.error.set(null);
    try {
      if (current) {
        await this.categoryService.update(current.id, input);
      } else {
        await this.categoryService.create(input);
      }
      this.cancelEdit();
    } catch (err) {
      this.error.set(this.describe(err, 'save'));
      // 404: someone else deleted it, so stop editing it.
      if (err instanceof HttpErrorResponse && err.status === 404) this.cancelEdit();
    }
    this.categories.reload();
  }

  // Turns an error from the API into a message for the page.
  private describe(err: unknown, action: 'save' | 'delete'): string {
    if (!(err instanceof HttpErrorResponse)) {
      return 'Something went wrong.';
    }
    if (err.status === 400 && err.error?.errors) {
      // ASP.NET Core validation errors look like { errors: { Name: ["..."] } }
      return Object.values(err.error.errors as Record<string, string[]>).flat().join(' ');
    }
    if (err.status === 404) {
      return 'This category no longer exists.';
    }
    if (action === 'save' && err.status === 500) {
      return 'The server could not save the category. A category with this name may already exist.';
    }
    return `Request failed (${err.status || 'no response'}). Is the API running?`;
  }
}
