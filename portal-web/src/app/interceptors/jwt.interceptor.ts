import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();
  const headers = token ? req.headers.set('Authorization', 'Bearer ' + token) : req.headers;
  return next(req.clone({ headers }));
};
