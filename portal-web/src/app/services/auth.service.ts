import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

export interface AuthRequest { username: string; password: string; }
export interface AuthResponse { token: string; refreshToken: string; username: string; rol: string; }

const API = '/api/v1';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient, private router: Router) {}

  login(req: AuthRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/auth/login`, req);
  }

  saveToken(res: AuthResponse) {
    localStorage.setItem('sigio_token', res.token);
    localStorage.setItem('sigio_user', res.username);
    localStorage.setItem('sigio_rol', res.rol);
  }

  getToken(): string | null {
    return localStorage.getItem('sigio_token');
  }

  getUser(): string | null {
    return localStorage.getItem('sigio_user');
  }

  getRol(): string | null {
    return localStorage.getItem('sigio_rol');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  esCiudadano(): boolean {
    return this.getRol() === 'CIUDADANO';
  }

  logout(destino: string = '/login') {
    localStorage.removeItem('sigio_token');
    localStorage.removeItem('sigio_user');
    localStorage.removeItem('sigio_rol');
    localStorage.removeItem('sigio_ciudadano_documento');
    this.router.navigate([destino]);
  }
}
