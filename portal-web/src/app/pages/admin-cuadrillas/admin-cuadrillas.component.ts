import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface Zona { id: number; codigo: string; nombre: string; }

@Component({
  selector: 'app-admin-cuadrillas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Cuadrillas</h3>
        <p class="subtitle">Equipos de campo, turnos y especialidades</p>
      </div>
      <span class="badge badge-estado">{{ cuadrillas.length }} registradas</span>
    </div>

    <div class="layout-split">
    <div class="card">
      <div class="card-header">
        <h4>Cuadrillas registradas</h4>
      </div>
      <div class="card-body" style="padding:0;">
        <table class="table">
          <thead>
            <tr><th>Código</th><th>Nombre</th><th>Turno</th><th>Zona</th><th>Especialidad</th><th>Activo</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of cuadrillas">
              <td>{{ c.codigo }}</td><td>{{ c.nombre }}</td><td>{{ c.turno }}</td>
              <td>{{ nombreZona(c.zonaId) }}</td><td>{{ c.especialidad }}</td>
              <td><span class="badge" [class]="c.activo ? 'badge-success' : 'badge-danger'">{{ c.activo ? 'Sí' : 'No' }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h4>Nueva cuadrilla</h4>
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
          <label>Turno</label>
          <select class="input" [(ngModel)]="nuevo.turno">
            <option value="MANANA">Mañana</option>
            <option value="TARDE">Tarde</option>
            <option value="NOCHE">Noche</option>
          </select>
        </div>
        <div class="form-group">
          <label>Zona</label>
          <select class="input" [(ngModel)]="nuevo.zonaId">
            <option *ngFor="let z of zonas" [ngValue]="z.id">{{ z.codigo }} - {{ z.nombre }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Especialidad</label>
          <input class="input" [(ngModel)]="nuevo.especialidad" placeholder="Ej: Fontanería" />
        </div>
        <div class="form-group">
          <label>Capacidad máxima</label>
          <input class="input" [(ngModel)]="nuevo.capacidadMaxima" type="number" min="1" />
        </div>
        <button class="btn btn-primary btn-full" style="margin-top:1rem;" (click)="crear()">Crear Cuadrilla</button>

        <div *ngIf="mensaje" class="alert alert-success" style="margin-top:1rem">{{ mensaje }}</div>
      </div>
    </div>
    </div>
  `
})
export class AdminCuadrillasComponent {
  private api = inject(ApiService);
  cuadrillas: any[] = [];
  zonas: Zona[] = [];
  nuevo: any = { codigo: '', nombre: '', turno: 'MANANA', zonaId: null, especialidad: 'Fontanería', capacidadMaxima: 3, activo: true };
  mensaje = '';
  error = '';

  constructor() {
    this.api.get<Zona[]>('/zonas').subscribe({
      next: (d) => { this.zonas = d || []; if (this.zonas.length > 0) this.nuevo.zonaId = this.zonas[0].id; },
      error: () => this.zonas = []
    });
    this.cargar();
  }

  private cargar() {
    this.api.get<any[]>('/cuadrillas').subscribe({
      next: (d) => this.cuadrillas = d || [],
      error: () => this.cuadrillas = []
    });
  }

  nombreZona(zonaId?: number): string {
    const z = this.zonas.find(x => x.id === zonaId);
    return z ? `${z.codigo} - ${z.nombre}` : String(zonaId ?? '');
  }

  crear() {
    if (!this.nuevo.zonaId) { this.error = 'Seleccione una zona'; return; }
    this.api.post('/cuadrillas', this.nuevo).subscribe({
      next: () => { this.mensaje = 'Cuadrilla creada'; this.error = ''; this.nuevo = { codigo: '', nombre: '', turno: 'MANANA', zonaId: this.zonas[0]?.id ?? null, especialidad: 'Fontanería', capacidadMaxima: 3, activo: true }; this.cargar(); },
      error: (err) => { this.error = err?.error?.message || 'Error al crear cuadrilla'; }
    });
  }
}
