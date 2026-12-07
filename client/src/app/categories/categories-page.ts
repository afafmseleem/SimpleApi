import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category, CategoryInput } from './category.model';
import { CategoryService } from './category.service';

type Action = 'load' | 'save' | 'delete';

@Component({
  selector: 'app-categories-page',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './categories-page.html',
  styleUrl: './categories-page.css',
})
export class CategoriesPage implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  // The category being edited, or null when the form adds a new one.
  protected readonly editing = signal<Category | null>(null);

  // Same limits as CreateCategoryDto and UpdateCategoryDto in the API.
  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    description: ['', Validators.maxLength(200)],
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.categoryService.getAll().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.showError(err, 'load');
        this.loading.set(false);
      },
    });
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, description } = this.form.getRawValue();
    const input: CategoryInput = { name: name.trim(), description: description.trim() || null };
    const current = this.editing();
    const request = current
      ? this.categoryService.update(current.id, input)
      : this.categoryService.create(input);

    this.saving.set(true);
    this.error.set(null);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.showError(err, 'save');
      },
    });
  }

  protected startEdit(category: Category): void {
    this.editing.set(category);
    this.error.set(null);
    this.form.setValue({ name: category.name, description: category.description ?? '' });
  }

  protected cancelEdit(): void {
    this.editing.set(null);
    this.form.reset();
  }

  protected remove(category: Category): void {
    // The database deletes a category's products with it (cascade delete).
    const ok = confirm(
      `Delete "${category.name}"?\n\nAny products in this category will be deleted too.`,
    );
    if (!ok) return;

    this.error.set(null);
    this.categoryService.delete(category.id).subscribe({
      next: () => {
        if (this.editing()?.id === category.id) this.cancelEdit();
        this.load();
      },
      error: (err: HttpErrorResponse) => this.showError(err, 'delete'),
    });
  }

  private showError(err: HttpErrorResponse, action: Action): void {
    this.error.set(this.describe(err, action));

    // 404 on save or delete: someone else deleted it, so the list is out of date.
    if (err.status === 404 && action !== 'load') {
      this.cancelEdit();
      this.load();
    }
  }

  // Turns an HTTP error into a message for the page.
  private describe(err: HttpErrorResponse, action: Action): string {
    if (action === 'load') {
      return 'Could not load categories. Is the API running? (dotnet run --project API)';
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
