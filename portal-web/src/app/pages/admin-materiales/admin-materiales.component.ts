import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin-materiales',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Materiales</h3>
        <p class="subtitle">Catálogo de materiales y control de stock</p>
      </div>
      <span class="badge badge-estado">{{ materiales.length }} registrados</span>
    </div>

    <div class="layout-split wide-form">
    <div class="card">
      <div class="card-header">
        <h4>Materiales y stock</h4>
      </div>
      <div class="card-body" style="padding:0;">
        <table class="table">
          <thead>
            <tr><th>Código</th><th>Nombre</th><th>Unidad</th><th>Stock</th><th>Mínimo</th><th>Costo</th><th>Activo</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let m of materiales" [class.stock-bajo]="(m.stockActual ?? 0) <= (m.stockMinimo ?? 0)">
              <td>{{ m.codigo }}</td><td>{{ m.nombre }}</td><td>{{ m.unidadMedida }}</td>
              <td>{{ m.stockActual }}</td><td>{{ m.stockMinimo }}</td>
              <td>{{ m.costoUnitario }}</td>
              <td><span class="badge" [class]="m.activo ? 'badge-success' : 'badge-danger'">{{ m.activo ? 'Sí' : 'No' }}</span></td>
            </tr>
          </tbody>
        </table>
        <div class="text-muted" style="margin-top:0.5rem;">
          Los materiales en <span style="color:#dc2626;font-weight:600;">rojo</span> están en o por debajo del stock mínimo.
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h4>Nuevo material</h4>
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
          <label>Unidad de medida</label>
          <input class="input" [(ngModel)]="nuevo.unidadMedida" placeholder="unidades, metros, kg..." />
        </div>
        <div class="form-group">
          <label>Stock actual</label>
          <input class="input" [(ngModel)]="nuevo.stockActual" type="number" min="0" />
        </div>
        <div class="form-group">
          <label>Stock mínimo</label>
          <input class="input" [(ngModel)]="nuevo.stockMinimo" type="number" min="0" />
        </div>
        <div class="form-group">
          <label>Costo unitario</label>
          <input class="input" [(ngModel)]="nuevo.costoUnitario" type="number" step="0.01" />
        </div>
        <button class="btn btn-primary btn-full" style="margin-top:1rem;" (click)="crear()">Crear Material</button>

        <div *ngIf="mensaje" class="alert alert-success" style="margin-top:1rem">{{ mensaje }}</div>
      </div>
    </div>
    </div>
  `,
  styles: [`
    .stock-bajo { color: #dc2626; font-weight: 600; }
  `]
})
export class AdminMaterialesComponent {
  private api = inject(ApiService);
  materiales: any[] = [];
  nuevo: any = { codigo: '', nombre: '', unidadMedida: '', stockActual: 0, stockMinimo: 0, costoUnitario: null, activo: true };
  mensaje = '';
  error = '';

  constructor() { this.cargar(); }

  private cargar() {
    this.api.get<any[]>('/materiales').subscribe({
      next: (d) => this.materiales = d || [],
      error: () => this.materiales = []
    });
  }

  crear() {
    if (!this.nuevo.codigo?.trim() || !this.nuevo.nombre?.trim() || !this.nuevo.unidadMedida?.trim()) { this.error = 'Código, nombre y unidad de medida son obligatorios'; return; }
    this.api.post('/materiales', this.nuevo).subscribe({
      next: () => { this.mensaje = 'Material creado'; this.error = ''; this.nuevo = { codigo: '', nombre: '', unidadMedida: '', stockActual: 0, stockMinimo: 0, costoUnitario: null, activo: true }; this.cargar(); },
      error: (err) => { this.error = err?.error?.message || 'Error al crear material'; }
    });
  }
}
