import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-ciudadano-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="login-page">
      <!-- Panel ciudadano -->
      <aside class="login-hero">
        <div class="login-hero-brand">
          <span class="brand-mark">S</span>
          <span class="brand-text">
            <span class="brand-name">SIGIO</span>
            <span class="brand-sub">SEDAPAL · Portal ciudadano</span>
          </span>
        </div>

        <div class="login-hero-copy">
          <h1>Sus incidencias de agua, resueltas y a la vista.</h1>
          <p>
            Reporte fugas, falta de agua o problemas de alcantarillado en su zona y
            siga el avance de cada caso con su código de ticket, sin llamadas ni trámites
            adicionales.
          </p>
          <ul class="login-features">
            <li>
              <span class="check">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7" /></svg>
              </span>
              Reporte una incidencia en pocos pasos
            </li>
            <li>
              <span class="check">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7" /></svg>
              </span>
              Siga el estado con su código de ticket
            </li>
            <li>
              <span class="check">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7" /></svg>
              </span>
              Todo su historial en un solo panel
            </li>
          </ul>
        </div>

        <div class="login-hero-stats">
          <div>
            <strong>3 pasos</strong>
            <span>Para reportar</span>
          </div>
          <div>
            <strong>24/7</strong>
            <span>Disponible en línea</span>
          </div>
          <div>
            <strong>1 panel</strong>
            <span>Con todo su historial</span>
          </div>
        </div>
      </aside>

      <!-- Formulario -->
      <section class="login-panel">
        <div class="login-card">
          <div class="login-brand">
            <span class="brand-mark">S</span>
            <span class="brand-text">
              <span class="brand-name">SIGIO</span>
              <span class="brand-sub">Portal ciudadano</span>
            </span>
          </div>

          <h2>Iniciar sesión</h2>
          <p class="login-intro">Acceda para reportar incidencias y seguir su estado.</p>

          <div *ngIf="error" class="alert alert-error">{{ error }}</div>

          <form class="login-form" (ngSubmit)="login()">
            <div class="form-group">
              <label>Usuario</label>
              <input
                class="input"
                [(ngModel)]="credentials.username"
                name="username"
                placeholder="Su usuario de ciudadano"
                autocomplete="username"
                required />
            </div>
            <div class="form-group">
              <label>Contraseña</label>
              <input
                class="input"
                type="password"
                [(ngModel)]="credentials.password"
                name="password"
                placeholder="••••••••"
                autocomplete="current-password"
                required />
            </div>

            <button class="btn btn-primary btn-full" type="submit">Ingresar</button>
          </form>

          <div class="login-links">
            <span>
              ¿No tiene cuenta?
              <a routerLink="/ciudadano/registro">Regístrese como ciudadano</a>
            </span>
          </div>

          <div class="login-divider">o</div>

          <a routerLink="/login" class="btn btn-secondary login-alt">Acceso institucional (personal SEDAPAL)</a>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .login-panel .brand-text {
      line-height: 1.15;
    }
  `]
})
export class CiudadanoLoginComponent {
  credentials = { username: '', password: '' };
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    this.auth.login(this.credentials).subscribe({
      next: (res) => {
        this.auth.saveToken(res);
        this.router.navigate(['/ciudadano/dashboard']);
      },
      error: () => { this.error = 'Credenciales inválidas'; }
    });
  }
}
