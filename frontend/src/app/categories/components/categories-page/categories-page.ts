import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormField, FormRoot, form, maxLength, pattern, required } from '@angular/forms/signals';
import { Category, CategoryInput } from '../../models/category';
import { CategoryService } from '../../services/category-service';

// What the form holds while the user types.
interface CategoryFormModel {
  name: string;
  description: string;
}

const emptyForm: CategoryFormModel = { name: '', description: '' };

// COMPONENT: the page the user sees (.html + .css) and what happens on clicks.
// It gets its data from CategoryService, never from the API directly.
@Component({
  selector: 'app-categories-page',
  imports: [FormRoot, FormField, DatePipe],
  templateUrl: './categories-page.html',
  styleUrl: './categories-page.css',
})
export class CategoriesPage {
  private readonly categoryService = inject(CategoryService);

  // The two pop-ups in the template (#formDialog and #deleteDialog).
  private readonly formDialog = viewChild.required<ElementRef<HTMLDialogElement>>('formDialog');
  private readonly deleteDialog = viewChild.required<ElementRef<HTMLDialogElement>>('deleteDialog');

  // The list from GET /api/categories, with value(), isLoading() and error().
  protected readonly categories = this.categoryService.categories;

  // The category in the form pop-up, or null when it adds a new one.
  protected readonly editing = signal<Category | null>(null);

  // The category in the delete pop-up.
  protected readonly deleting = signal<Category | null>(null);
  protected readonly deleteInProgress = signal(false);

  // Error messages: one inside the form pop-up, one above the table.
  protected readonly formError = signal<string | null>(null);
  protected readonly pageError = signal<string | null>(null);

  // Short message in the corner, e.g. "Category added."
  protected readonly toast = signal<string | null>(null);
  private toastTimer?: ReturnType<typeof setTimeout>;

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

  protected openCreate(): void {
    this.openForm(null, emptyForm);
  }

  protected openEdit(category: Category): void {
    this.openForm(category, { name: category.name, description: category.description ?? '' });
  }

  protected askDelete(category: Category): void {
    this.pageError.set(null);
    this.deleting.set(category);
    this.deleteDialog().nativeElement.showModal();
  }

  protected async confirmDelete(category: Category): Promise<void> {
    this.deleteInProgress.set(true);
    try {
      await this.categoryService.delete(category.id);
      this.showToast('Category deleted.');
    } catch (err) {
      this.pageError.set(this.describe(err, 'delete'));
    }
    this.deleteInProgress.set(false);
    this.deleteDialog().nativeElement.close();
    this.categories.reload();
  }

  private openForm(category: Category | null, values: CategoryFormModel): void {
    this.editing.set(category);
    this.formError.set(null);
    this.pageError.set(null);
    this.categoryForm().reset({ ...values });
    this.formDialog().nativeElement.showModal();
  }

  private async save(): Promise<void> {
    const { name, description } = this.model();
    const input: CategoryInput = { name: name.trim(), description: description.trim() || null };
    const current = this.editing();

    this.formError.set(null);
    try {
      if (current) {
        await this.categoryService.update(current.id, input);
        this.showToast('Category updated.');
      } else {
        await this.categoryService.create(input);
        this.showToast('Category added.');
      }
      this.formDialog().nativeElement.close();
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 404) {
        // Someone else deleted it: close the pop-up and say so above the table.
        this.formDialog().nativeElement.close();
        this.pageError.set(this.describe(err, 'save'));
      } else {
        this.formError.set(this.describe(err, 'save'));
      }
    }
    this.categories.reload();
  }

  private showToast(message: string): void {
    clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(null), 3000);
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
