import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', loadChildren: () => import('./features/home/home.routes').then(m => m.HOME_ROUTES) },
  { path: 'avatar', loadChildren: () => import('./features/avatar/avatar.routes').then(m => m.AVATAR_ROUTES) },
  { path: 'ecuaciones', loadChildren: () => import('./features/equations/equations.routes').then(m => m.EQUATIONS_ROUTES) },
  { path: '**', redirectTo: 'home' }
];
