import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

/**
 * Protege el portal institucional. Un ciudadano autenticado no debe acceder
 * al panel operativo, por lo que se le redirige a su propio portal.
 */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }
  if (auth.getRol() === 'CIUDADANO') {
    return router.createUrlTree(['/ciudadano/dashboard']);
  }
  return true;
};

/**
 * Protege las rutas del portal ciudadano.
 */
export const ciudadanoGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/ciudadano/login']);
  }
  if (auth.getRol() !== 'CIUDADANO') {
    return router.createUrlTree(['/dashboard']);
  }
  return true;
};
