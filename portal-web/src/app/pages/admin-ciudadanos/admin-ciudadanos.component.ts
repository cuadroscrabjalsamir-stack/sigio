import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface Ciudadano {
  id?: number;
  numDocumento: string;
  nombres: string;
  apellidos?: string;
  telefono?: string;
  email?: string;
  direccion?: string;
}

@Component({
  selector: 'app-admin-ciudadanos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Padrón de ciudadanos</h3>
        <p class="subtitle">Registro de ciudadanos para el reporte de incidencias</p>
      </div>
      <span class="badge badge-estado">{{ ciudadanos.length }} registrados</span>
    </div>

    <div class="layout-split wide-form">
    <div class="card">
      <div class="card-header">
        <h4>Ciudadanos registrados</h4>
      </div>
      <div class="card-body" style="padding:0;">
        <div style="display:flex;gap:0.5rem;padding:0.9rem 1.35rem;">
          <input class="input" [(ngModel)]="filtroDocumento" placeholder="Buscar por documento (Ej: 70000001)" />
          <button class="btn btn-secondary btn-sm" (click)="buscarPorDocumento()">Buscar</button>
          <button class="btn btn-secondary btn-sm" (click)="cargar()">Limpiar</button>
        </div>

        <table class="table">
          <thead>
            <tr><th>Documento</th><th>Nombres</th><th>Apellidos</th><th>Teléfono</th><th>Email</th><th></th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of ciudadanos">
              <td>{{ c.numDocumento }}</td><td>{{ c.nombres }}</td><td>{{ c.apellidos }}</td>
              <td>{{ c.telefono }}</td><td>{{ c.email }}</td>
              <td><button class="btn btn-secondary btn-sm" (click)="seleccionar(c)">Editar</button></td>
            </tr>
            <tr *ngIf="ciudadanos.length === 0">
              <td colspan="6" class="text-muted" style="text-align:center;">No se encontraron ciudadanos.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h4>{{ editando ? 'Editar ciudadano' : 'Registrar ciudadano' }}</h4>
      </div>
      <div class="card-body">
        <div *ngIf="error" class="alert alert-error">{{ error }}</div>

        <div class="form-group">
          <label>Número de documento</label>
          <input class="input" [(ngModel)]="modelo.numDocumento" [disabled]="editando" />
        </div>
        <div class="form-group">
          <label>Nombres</label>
          <input class="input" [(ngModel)]="modelo.nombres" />
        </div>
        <div class="form-group">
          <label>Apellidos</label>
          <input class="input" [(ngModel)]="modelo.apellidos" />
        </div>
        <div class="form-group">
          <label>Teléfono</label>
          <input class="input" [(ngModel)]="modelo.telefono" />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input class="input" [(ngModel)]="modelo.email" />
        </div>
        <div class="form-group">
          <label>Dirección</label>
          <input class="input" [(ngModel)]="modelo.direccion" />
        </div>
        <button class="btn btn-primary btn-full" style="margin-top:1rem;" (click)="guardar()">{{ editando ? 'Actualizar' : 'Registrar' }}</button>
        <button *ngIf="editando" class="btn btn-secondary btn-full" style="margin-top:0.5rem;" (click)="cancelar()">Cancelar</button>

        <div *ngIf="mensaje" class="alert alert-success" style="margin-top:1rem">{{ mensaje }}</div>
      </div>
    </div>
    </div>
  `
})
export class AdminCiudadanosComponent {
  private api = inject(ApiService);
  ciudadanos: Ciudadano[] = [];
  modelo: Ciudadano = { numDocumento: '', nombres: '', apellidos: '', telefono: '', email: '', direccion: '' };
  filtroDocumento = '';
  editando = false;
  idEdicion?: number;
  mensaje = '';
  error = '';

  constructor() { this.cargar(); }

  cargar() {
    this.api.get<Ciudadano[]>('/ciudadanos').subscribe({
      next: (d) => this.ciudadanos = d || [],
      error: () => this.ciudadanos = []
    });
  }

  buscarPorDocumento() {
    if (!this.filtroDocumento?.trim()) { this.cargar(); return; }
    this.api.get<Ciudadano>(`/ciudadanos/documento/${this.filtroDocumento.trim()}`).subscribe({
      next: (c) => this.ciudadanos = [c],
      error: () => this.ciudadanos = []
    });
  }

  seleccionar(c: Ciudadano) {
    this.editando = true;
    this.idEdicion = c.id;
    this.modelo = { ...c };
  }

  cancelar() {
    this.editando = false;
    this.idEdicion = undefined;
    this.modelo = { numDocumento: '', nombres: '', apellidos: '', telefono: '', email: '', direccion: '' };
    this.error = '';
    this.mensaje = '';
  }

  guardar() {
    if (!this.modelo.numDocumento?.trim() || !this.modelo.nombres?.trim()) { this.error = 'El documento y los nombres son obligatorios'; return; }
    if (this.editando && this.idEdicion != null) {
      this.api.put<Ciudadano>(`/ciudadanos/${this.idEdicion}`, this.modelo).subscribe({
        next: () => { this.mensaje = 'Ciudadano actualizado'; this.error = ''; this.cancelar(); this.cargar(); },
        error: (err) => { this.error = err?.error?.message || 'Error al actualizar'; }
      });
    } else {
      this.api.post<Ciudadano>('/ciudadanos', this.modelo).subscribe({
        next: () => { this.mensaje = 'Ciudadano registrado'; this.error = ''; this.modelo = { numDocumento: '', nombres: '', apellidos: '', telefono: '', email: '', direccion: '' }; this.cargar(); },
        error: (err) => { this.error = err?.error?.message || 'Error al registrar'; }
      });
    }
  }
}
