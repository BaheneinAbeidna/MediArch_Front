import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./pages/auth/login/login.component').then(
            (m) => m.LoginComponent
          ),
        title: 'Connexion — MediArch',
        canActivate: [guestGuard],
      },
      {
        path: 'signup',
        loadComponent: () =>
          import('./pages/auth/signup/signup.component').then(
            (m) => m.SignupComponent
          ),
        title: 'Inscription — MediArch',
        canActivate: [guestGuard],
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent
          ),
        title: 'Dashboard',
        data: { breadcrumb: 'Dashboard' },
      },
      {
        path: 'patients',
        loadComponent: () =>
          import('./pages/patients/patients.component').then(
            (m) => m.PatientsComponent
          ),
        title: 'Dossiers Patients',
        data: { breadcrumb: 'Dossiers Patients' },
      },
      {
        path: 'search',
        loadComponent: () =>
          import('./pages/search/search.component').then(
            (m) => m.SearchComponent
          ),
        title: 'Recherche Avancée',
        data: { breadcrumb: 'Recherche Avancée' },
      },
      {
        path: 'dossier/:id',
        loadComponent: () =>
          import('./pages/dossier/dossier.component').then(
            (m) => m.DossierComponent
          ),
        title: 'Dossier Patient',
        data: { breadcrumb: 'Dossier Patient' },
      },
      {
        path: 'stats',
        loadComponent: () =>
          import('./pages/stats/stats.component').then(
            (m) => m.StatsComponent
          ),
        title: 'Statistiques',
        data: { breadcrumb: 'Statistiques' },
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
