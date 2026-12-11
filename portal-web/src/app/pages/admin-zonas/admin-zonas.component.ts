import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin-zonas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Zonas</h3>
        <p class="subtitle">Sectores operativos y zonas críticas del servicio</p>
      </div>
      <span class="badge badge-estado">{{ zonas.length }} registradas</span>
    </div>

    <div class="layout-split">
    <div class="card">
      <div class="card-header">
        <h4>Zonas registradas</h4>
      </div>
      <div class="card-body" style="padding:0;">
        <table class="table">
          <thead>
            <tr><th>Código</th><th>Nombre</th><th>Sector</th><th>Distrito</th><th>Crítica</th><th>Activo</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let z of zonas">
              <td>{{ z.codigo }}</td><td>{{ z.nombre }}</td><td>{{ z.sector }}</td><td>{{ z.distrito }}</td>
              <td><span class="badge" [class]="z.esCritica ? 'badge-warning' : 'badge-estado'">{{ z.esCritica ? 'Sí' : 'No' }}</span></td>
              <td><span class="badge" [class]="z.activo ? 'badge-success' : 'badge-danger'">{{ z.activo ? 'Sí' : 'No' }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h4>Nueva zona</h4>
      </div>
      <div class="card-body">
        <div *ngIf="error" class="alert alert-error">{{ error }}</div>
        <div class="form-group">
          <label>Código</label>
          <input class="input" [(ngModel)]="nuevo.codigo" />
        </div>
        <div class="form-group">
          <label>Nombre</label>
          <input class="input" [(ngModel)]="nuevo.nombre" />
        </div>
        <div class="form-group">
          <label>Sector</label>
          <input class="input" [(ngModel)]="nuevo.sector" />
        </div>
        <div class="form-group">
          <label>Distrito</label>
          <input class="input" [(ngModel)]="nuevo.distrito" />
        </div>
        <div class="form-group">
          <label>Latitud</label>
          <input class="input" [(ngModel)]="nuevo.latitud" type="number" step="any" />
        </div>
        <div class="form-group">
          <label>Longitud</label>
          <input class="input" [(ngModel)]="nuevo.longitud" type="number" step="any" />
        </div>
        <div class="form-group" style="display:flex;align-items:center;gap:0.5rem;">
          <input type="checkbox" [(ngModel)]="nuevo.esCritica" />
          <label style="margin-bottom:0;">Zona crítica</label>
        </div>
        <button class="btn btn-primary btn-full" style="margin-top:1rem;" (click)="crear()">Crear Zona</button>

        <div *ngIf="mensaje" class="alert alert-success" style="margin-top:1rem">{{ mensaje }}</div>
      </div>
    </div>
    </div>
  `
})
export class AdminZonasComponent {
  private api = inject(ApiService);
  zonas: any[] = [];
  nuevo: any = { codigo: '', nombre: '', sector: '', distrito: '', latitud: null, longitud: null, esCritica: false, activo: true };
  mensaje = '';
  error = '';

  constructor() { this.cargar(); }

  private cargar() {
    this.api.get<any[]>('/zonas').subscribe({
      next: (d) => this.zonas = d || [],
      error: () => this.zonas = []
    });
  }

  crear() {
    if (!this.nuevo.codigo?.trim() || !this.nuevo.nombre?.trim()) { this.error = 'El código y el nombre son obligatorios'; return; }
    this.api.post('/zonas', this.nuevo).subscribe({
      next: () => { this.mensaje = 'Zona creada'; this.error = ''; this.nuevo = { codigo: '', nombre: '', sector: '', distrito: '', latitud: null, longitud: null, esCritica: false, activo: true }; this.cargar(); },
      error: (err) => { this.error = err?.error?.message || 'Error al crear zona'; }
    });
  }
}
