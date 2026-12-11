import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Usuarios</h3>
        <p class="subtitle">Cuentas, roles y acceso al sistema</p>
      </div>
      <span class="badge badge-estado">{{ usuarios.length }} registrados</span>
    </div>

    <div class="layout-split wide-form">
    <div class="card">
      <div class="card-header">
        <h4>Usuarios del sistema</h4>
      </div>
      <div class="card-body" style="padding:0;">
        <table class="table">
          <thead>
            <tr><th>Username</th><th>Email</th><th>Nombres</th><th>Apellidos</th><th>Rol</th><th>Activo</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let u of usuarios">
              <td>{{ u.username }}</td><td>{{ u.email }}</td><td>{{ u.nombres }}</td><td>{{ u.apellidos }}</td>
              <td>{{ u.rol }}</td><td><span class="badge" [class]="u.activo ? 'badge-success' : 'badge-danger'">{{ u.activo ? 'Sí' : 'No' }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h4>Nuevo usuario</h4>
      </div>
      <div class="card-body">
        <div *ngIf="error" class="alert alert-error">{{ error }}</div>

        <div class="form-group">
          <label>Username</label>
          <input class="input" [(ngModel)]="nuevo.username" />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input class="input" [(ngModel)]="nuevo.email" />
        </div>
        <div class="form-group">
          <label>Número de documento</label>
          <input class="input" [(ngModel)]="nuevo.numDocumento" placeholder="Ej: 70000001" />
        </div>
        <div class="form-group">
          <label>Nombres</label>
          <input class="input" [(ngModel)]="nuevo.nombres" />
        </div>
        <div class="form-group">
          <label>Apellidos</label>
          <input class="input" [(ngModel)]="nuevo.apellidos" />
        </div>
        <div class="form-group">
          <label>Teléfono</label>
          <input class="input" [(ngModel)]="nuevo.telefono" />
        </div>
        <div class="form-group">
          <label>Contraseña</label>
          <input class="input" [(ngModel)]="nuevo.password" type="password" />
        </div>
        <div class="form-group">
          <label>Rol</label>
          <select class="input" [(ngModel)]="nuevo.rol">
            <option value="OPERADOR">OPERADOR</option>
            <option value="COORDINADOR">COORDINADOR</option>
            <option value="JEFE_CUADRILLA">JEFE_CUADRILLA</option>
            <option value="CIUDADANO">CIUDADANO</option>
            <option value="GERENCIA">GERENCIA</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>
        <button class="btn btn-primary btn-full" style="margin-top:1rem;" (click)="crear()">Crear Usuario</button>

        <div *ngIf="mensaje" class="alert alert-success" style="margin-top:1rem">{{ mensaje }}</div>
      </div>
    </div>
    </div>
  `
})
export class AdminUsuariosComponent {
  private api = inject(ApiService);
  usuarios: any[] = [];
  nuevo: any = { username: '', email: '', password: '', nombres: '', apellidos: '', telefono: '', numDocumento: '', rol: 'OPERADOR' };
  mensaje = '';
  error = '';

  constructor() { this.cargar(); }

  private cargar() {
    this.api.get<any[]>('/admin/usuarios').subscribe({
      next: (d) => this.usuarios = d || [],
      error: () => this.usuarios = []
    });
  }

  crear() {
    this.api.post('/admin/usuarios', this.nuevo).subscribe({
      next: () => { this.mensaje = 'Usuario creado'; this.error = ''; this.nuevo = { username: '', email: '', password: '', nombres: '', apellidos: '', telefono: '', numDocumento: '', rol: 'OPERADOR' }; this.cargar(); },
      error: (err) => { this.error = err?.error?.message || 'Error al crear usuario'; }
    });
  }
}
