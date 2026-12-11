import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface Cuadrilla { id: number; codigo: string; nombre: string; }

@Component({
  selector: 'app-admin-tecnicos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Técnicos</h3>
        <p class="subtitle">Personal de campo asignado a las cuadrillas</p>
      </div>
      <span class="badge badge-estado">{{ tecnicos.length }} registrados</span>
    </div>

    <div class="layout-split">
    <div class="card">
      <div class="card-header">
        <h4>Técnicos registrados</h4>
      </div>
      <div class="card-body" style="padding:0;">
        <table class="table">
          <thead>
            <tr><th>Documento</th><th>Nombres</th><th>Apellidos</th><th>Especialidad</th><th>Cuadrilla</th><th>Activo</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let t of tecnicos">
              <td>{{ t.documento }}</td><td>{{ t.nombres }}</td><td>{{ t.apellidos }}</td>
              <td>{{ t.especialidad }}</td><td>{{ nombreCuadrilla(t.cuadrillaId) }}</td>
              <td><span class="badge" [class]="t.activo ? 'badge-success' : 'badge-danger'">{{ t.activo ? 'Sí' : 'No' }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h4>Nuevo técnico</h4>
      </div>
      <div class="card-body">
        <div *ngIf="error" class="alert alert-error">{{ error }}</div>

        <div class="form-group">
          <label>Documento</label>
          <input class="input" [(ngModel)]="nuevo.documento" />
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
          <label>Especialidad</label>
          <input class="input" [(ngModel)]="nuevo.especialidad" placeholder="Ej: Fontanería" />
        </div>
        <div class="form-group">
          <label>Cuadrilla</label>
          <select class="input" [(ngModel)]="nuevo.cuadrillaId">
            <option [ngValue]="null">Sin cuadrilla</option>
            <option *ngFor="let c of cuadrillas" [ngValue]="c.id">{{ c.codigo }} - {{ c.nombre }}</option>
          </select>
        </div>
        <button class="btn btn-primary btn-full" style="margin-top:1rem;" (click)="crear()">Crear Técnico</button>

        <div *ngIf="mensaje" class="alert alert-success" style="margin-top:1rem">{{ mensaje }}</div>
      </div>
    </div>
    </div>
  `
})
export class AdminTecnicosComponent {
  private api = inject(ApiService);
  tecnicos: any[] = [];
  cuadrillas: Cuadrilla[] = [];
  nuevo: any = { documento: '', nombres: '', apellidos: '', telefono: '', especialidad: '', cuadrillaId: null, activo: true };
  mensaje = '';
  error = '';

  constructor() {
    this.api.get<Cuadrilla[]>('/cuadrillas').subscribe({
      next: (d) => this.cuadrillas = d || [],
      error: () => this.cuadrillas = []
    });
    this.cargar();
  }

  private cargar() {
    this.api.get<any[]>('/tecnicos').subscribe({
      next: (d) => this.tecnicos = d || [],
      error: () => this.tecnicos = []
    });
  }

  nombreCuadrilla(cuadrillaId?: number): string {
    if (!cuadrillaId) return 'Sin cuadrilla';
    const c = this.cuadrillas.find(x => x.id === cuadrillaId);
    return c ? `${c.codigo} - ${c.nombre}` : String(cuadrillaId);
  }

  crear() {
    if (!this.nuevo.documento?.trim() || !this.nuevo.nombres?.trim()) { this.error = 'El documento y los nombres son obligatorios'; return; }
    this.api.post('/tecnicos', this.nuevo).subscribe({
      next: () => { this.mensaje = 'Técnico creado'; this.error = ''; this.nuevo = { documento: '', nombres: '', apellidos: '', telefono: '', especialidad: '', cuadrillaId: null, activo: true }; this.cargar(); },
      error: (err) => { this.error = err?.error?.message || 'Error al crear técnico'; }
    });
  }
}
