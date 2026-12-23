import { Routes } from '@angular/router';
import { CategoriesPage } from './categories/components/categories-page/categories-page';
import { ProductsPage } from './products/components/products-page/products-page';

export const routes: Routes = [
  { path: '', redirectTo: 'categories', pathMatch: 'full' },
  { path: 'categories', component: CategoriesPage, title: 'Categories | SimpleApi' },
  { path: 'products', component: ProductsPage, title: 'Products | SimpleApi' },
];
