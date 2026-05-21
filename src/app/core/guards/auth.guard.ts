import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/auth/login']);
  }

  if (auth.currentUser()) {
    return true;
  }

  return auth.restoreSession().pipe(
    map((user) => (user ? true : router.createUrlTree(['/auth/login'])))
  );
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return true;
  }

  if (auth.currentUser()) {
    return router.createUrlTree(['/dashboard']);
  }

  return auth.restoreSession().pipe(
    map((user) =>
      user ? router.createUrlTree(['/dashboard']) : true
    )
  );
};
