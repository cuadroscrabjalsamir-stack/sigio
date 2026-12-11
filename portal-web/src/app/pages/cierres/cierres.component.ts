import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-cierres',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Cierres</h3>
        <p class="subtitle">Órdenes finalizadas pendientes de conformidad</p>
      </div>
      <span class="badge badge-estado">{{ cierres.length }} pendientes</span>
    </div>

    <div class="card">
      <div class="card-header">
        <h4>Cierres pendientes de aprobación</h4>
      </div>
      <div class="card-body" style="padding:0;">
        <table class="table" *ngIf="cierres.length">
          <thead>
            <tr><th>Orden</th><th>Incidencia</th><th>Solución</th><th>Conformidad</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of cierres">
              <td>{{ c.ordenId }}</td>
              <td>{{ c.incidenciaId }}</td>
              <td>{{ c.descripcionSolucion }}</td>
              <td><span class="badge" [class]="c.conformidad ? 'badge-success' : 'badge-danger'">{{ c.conformidad ? 'Sí' : 'No' }}</span></td>
              <td>
                <button class="btn btn-primary btn-sm" (click)="aprobar(c.ordenId, true)">Aprobar</button>
                <button class="btn btn-secondary btn-sm" style="margin-left:0.5rem;" (click)="aprobar(c.ordenId, false)">Rechazar</button>
              </td>
            </tr>
          </tbody>
        </table>
        <div *ngIf="!cierres.length" class="empty-state">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 13h4l1.5 2.5h5L16 13h4" />
              <path d="M5.5 4.5h13l1.5 8.5v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5l2.5-8.5Z" />
            </svg>
          </div>
          <p>No hay cierres pendientes.</p>
        </div>

        <div *ngIf="mensaje" class="alert alert-success" style="margin-top:1rem">{{ mensaje }}</div>
        <div *ngIf="error" class="alert alert-error" style="margin-top:1rem">{{ error }}</div>
      </div>
    </div>
  `
})
export class CierresComponent {
  private api = inject(ApiService);
  cierres: any[] = [];
  mensaje = '';
  error = '';

  constructor() {
    this.api.get<any[]>('/cierres/pendientes').subscribe({
      next: (d) => this.cierres = d || [],
      error: () => this.cierres = []
    });
  }

  aprobar(ordenId: number, aprobada: boolean) {
    this.api.post(`/cierres/${ordenId}/aprobar`, { aprobada: aprobada, observaciones: '' }).subscribe({
      next: () => {
        this.mensaje = aprobada ? 'Cierre aprobado' : 'Cierre rechazado';
        this.error = '';
        this.cierres = this.cierres.filter(c => c.ordenId !== ordenId);
      },
      error: () => { this.error = 'Error al procesar la aprobación'; }
    });
  }
}
