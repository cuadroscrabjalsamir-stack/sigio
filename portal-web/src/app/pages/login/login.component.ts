import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="login-page">
      <!-- Panel institucional -->
      <aside class="login-hero">
        <div class="login-hero-brand">
          <span class="brand-mark">S</span>
          <span class="brand-text">
            <span class="brand-name">SIGIO</span>
            <span class="brand-sub">SEDAPAL · Gestión operativa</span>
          </span>
        </div>

        <div class="login-hero-copy">
          <h1>Incidencias atendidas con trazabilidad total.</h1>
          <p>
            Plataforma integrada para registrar, priorizar y asignar incidencias de agua
            y saneamiento, con seguimiento en tiempo real y evidencia digital de cada
            orden de trabajo.
          </p>
          <ul class="login-features">
            <li>
              <span class="check">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7" /></svg>
              </span>
              Registro multicanal y priorización automática por SLA
            </li>
            <li>
              <span class="check">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7" /></svg>
              </span>
              Asignación de cuadrillas por zona, carga y disponibilidad
            </li>
            <li>
              <span class="check">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7" /></svg>
              </span>
              Trazabilidad completa y conformidad del ciudadano
            </li>
          </ul>
        </div>

        <div class="login-hero-stats">
          <div>
            <strong>1 248</strong>
            <span>Incidencias gestionadas</span>
          </div>
          <div>
            <strong>92.4%</strong>
            <span>Cumplimiento de SLA</span>
          </div>
          <div>
            <strong>6.4 h</strong>
            <span>Tiempo medio de atención</span>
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
              <span class="brand-sub">SEDAPAL · Gestión operativa</span>
            </span>
          </div>

          <h2>Iniciar sesión</h2>
          <p class="login-intro">Ingrese sus credenciales para acceder al panel operativo.</p>

          <div *ngIf="error" class="alert alert-error">{{ error }}</div>

          <form class="login-form" (ngSubmit)="login()">
            <div class="form-group">
              <label>Usuario institucional</label>
              <input
                class="input"
                [(ngModel)]="credentials.username"
                name="username"
                placeholder="nombre.apellido@sedapal.gob.pe"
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

            <div class="login-options">
              <label><input type="checkbox" name="recordar" /> Recordarme</label>
              <span>Solo personal autorizado</span>
            </div>

            <button class="btn btn-primary btn-full" type="submit">Ingresar al sistema</button>
          </form>

          <div class="login-divider">o</div>

          <a routerLink="/ciudadano/login" class="btn btn-secondary login-alt">Acceder con cuenta ciudadana</a>

          <div class="login-credentials">
            <small>Demo: usuario <strong>admin</strong> · contraseña <strong>Admin123!</strong></small>
          </div>

          <p class="login-legal">
            El acceso está restringido al personal autorizado de SEDAPAL.
            Los intentos de acceso no autorizados pueden ser registrados.
          </p>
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
export class LoginComponent {
  credentials = { username: '', password: '' };
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    this.auth.login(this.credentials).subscribe({
      next: (res) => {
        this.auth.saveToken(res);
        this.router.navigate(['/dashboard']);
      },
      error: () => { this.error = 'Credenciales inválidas'; }
    });
  }
}
