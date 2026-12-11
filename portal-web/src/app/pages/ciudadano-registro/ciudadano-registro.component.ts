import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-ciudadano-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="login-page">
      <!-- Panel informativo -->
      <aside class="login-hero">
        <div class="login-hero-brand">
          <span class="brand-mark">S</span>
          <span class="brand-text">
            <span class="brand-name">SIGIO</span>
            <span class="brand-sub">SEDAPAL · Portal ciudadano</span>
          </span>
        </div>

        <div class="login-hero-copy">
          <h1>Cree su cuenta y reporte en minutos.</h1>
          <p>
            Con su cuenta de ciudadano puede registrar incidencias de agua y
            saneamiento, seguir cada caso con su código de ticket y consultar todo
            su historial desde un solo panel.
          </p>
          <ul class="login-features">
            <li>
              <span class="check">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7" /></svg>
              </span>
              Identifíquese con su documento de identidad
            </li>
            <li>
              <span class="check">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7" /></svg>
              </span>
              Reciba un código de ticket por cada reporte
            </li>
            <li>
              <span class="check">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7" /></svg>
              </span>
              Consulte el avance cuando lo necesite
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
        <div class="login-card" style="max-width:420px;">
          <div class="login-brand">
            <span class="brand-mark">S</span>
            <span class="brand-text">
              <span class="brand-name">SIGIO</span>
              <span class="brand-sub">Portal ciudadano</span>
            </span>
          </div>

          <h2>Crear cuenta</h2>
          <p class="login-intro">Registre sus datos para reportar incidencias y consultar su estado.</p>

          <div *ngIf="error" class="alert alert-error">{{ error }}</div>
          <div *ngIf="mensaje" class="alert alert-success">{{ mensaje }}</div>

          <form class="login-form" (ngSubmit)="registrar()">
            <div class="reg-grid">
              <div class="form-group">
                <label>Número de documento (DNI)</label>
                <input class="input" [(ngModel)]="modelo.numDocumento" name="numDocumento" placeholder="Ej: 70000001" required />
              </div>
              <div class="form-group">
                <label>Teléfono</label>
                <input class="input" [(ngModel)]="modelo.telefono" name="telefono" placeholder="999888777" />
              </div>
            </div>

            <div class="reg-grid">
              <div class="form-group">
                <label>Nombres</label>
                <input class="input" [(ngModel)]="modelo.nombres" name="nombres" placeholder="Nombres" required />
              </div>
              <div class="form-group">
                <label>Apellidos</label>
                <input class="input" [(ngModel)]="modelo.apellidos" name="apellidos" placeholder="Apellidos" required />
              </div>
            </div>

            <div class="form-group">
              <label>Correo electrónico</label>
              <input class="input" [(ngModel)]="modelo.email" name="email" type="email" placeholder="correo@ejemplo.com" required />
            </div>

            <div class="form-group">
              <label>Usuario</label>
              <input class="input" [(ngModel)]="modelo.username" name="username" placeholder="Elija un nombre de usuario" required />
            </div>

            <div class="form-group">
              <label>Contraseña</label>
              <input class="input" [(ngModel)]="modelo.password" name="password" type="password" placeholder="••••••••" required />
            </div>

            <button class="btn btn-primary btn-full" type="submit">Registrar cuenta</button>
          </form>

          <div class="login-links">
            <span>
              ¿Ya tiene cuenta?
              <a routerLink="/ciudadano/login">Inicie sesión aquí</a>
            </span>
            <a routerLink="/login" class="muted">Acceso institucional (personal SEDAPAL)</a>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .reg-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .reg-grid .form-group {
      margin-bottom: 0;
    }
    @media (max-width: 520px) {
      .reg-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class CiudadanoRegistroComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);

  modelo: any = {
    numDocumento: '', nombres: '', apellidos: '',
    username: '', email: '', telefono: '', password: '',
    rol: 'CIUDADANO', activo: true
  };
  error = '';
  mensaje = '';

  registrar() {
    if (!this.modelo.numDocumento?.trim()) { this.error = 'El número de documento es obligatorio'; return; }
    if (!this.modelo.nombres?.trim()) { this.error = 'Los nombres son obligatorios'; return; }
    if (!this.modelo.username?.trim()) { this.error = 'El usuario es obligatorio'; return; }
    if (!this.modelo.password) { this.error = 'La contraseña es obligatoria'; return; }

    this.api.post<any>('/auth/registro-ciudadano', this.modelo).subscribe({
      next: (res) => {
        this.error = '';
        if (res?.token) {
          // El backend autentica automaticamente al ciudadano tras el registro.
          this.auth.saveToken(res);
          this.router.navigate(['/ciudadano/dashboard']);
        } else {
          this.mensaje = 'Cuenta creada exitosamente. Ya puede iniciar sesión.';
          this.router.navigate(['/ciudadano/login']);
        }
      },
      error: (err: any) => { this.error = err?.error?.message || 'Error al crear la cuenta'; }
    });
  }
}
