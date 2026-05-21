import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const isAuthRoute =
        req.url.includes('/api/auth/login') ||
        req.url.includes('/api/auth/signup');

      if (err.status === 401 && auth.isAuthenticated() && !isAuthRoute) {
        auth.logout();
      }

      return throwError(() => err);
    })
  );
};
