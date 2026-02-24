import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
    { path: 'masters', loadComponent: () => import('./features/masters/masters.component').then(m => m.MastersComponent) },
    { path: 'seat-matrix', loadComponent: () => import('./features/seat-matrix/seat-matrix.component').then(m => m.SeatMatrixComponent) },
    { path: 'applicants', loadComponent: () => import('./features/applicants/applicants.component').then(m => m.ApplicantsComponent) },
    { path: 'allocation', loadComponent: () => import('./features/allocation/allocation.component').then(m => m.AllocationComponent) },
    { path: 'confirmation', loadComponent: () => import('./features/confirmation/confirmation.component').then(m => m.ConfirmationComponent) },
    { path: '**', redirectTo: 'dashboard' },
];
