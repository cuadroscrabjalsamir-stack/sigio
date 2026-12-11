import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface Orden {
  id: number;
  numeroOrden: string;
  estado: string;
  porcentajeAvance?: number;
  incidenciaId?: number;
}

@Component({
  selector: 'app-ordenes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Órdenes de trabajo</h3>
        <p class="subtitle">Avance en campo y cierre de las órdenes activas</p>
      </div>
      <span class="badge badge-estado">{{ ordenes.length }} activas</span>
    </div>

    <div class="layout-split wide-form">
      <div class="card">
        <div class="card-header">
          <h4>Órdenes activas</h4>
        </div>
        <div class="card-body" style="padding:0;">
          <table class="table">
            <thead>
              <tr><th>Orden</th><th>Estado</th><th>Avance</th><th></th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let o of ordenes" [class.fila-activa]="seleccionada?.id === o.id">
                <td><span class="mono">{{ o.numeroOrden }}</span></td>
                <td><span class="badge" [class]="badgeEstado(o.estado)">{{ o.estado }}</span></td>
                <td>
                  <div class="progress">
                    <span class="progress-fill" [style.width.%]="o.porcentajeAvance || 0"></span>
                  </div>
                  <span class="progress-label">{{ o.porcentajeAvance || 0 }}%</span>
                </td>
                <td style="text-align:right;">
                  <button class="btn btn-secondary btn-sm" (click)="seleccionar(o)">Atender</button>
                </td>
              </tr>
              <tr *ngIf="ordenes.length === 0">
                <td colspan="4" class="empty-cell">No hay órdenes activas.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card" *ngIf="seleccionada">
        <div class="card-header">
          <h4>Orden {{ seleccionada.numeroOrden }}</h4>
          <span class="badge" [class]="badgeEstado(seleccionada.estado)">{{ seleccionada.estado }}</span>
        </div>
        <div class="card-body">
          <div class="order-summary">
            <div class="order-summary-row">
              <span>Avance actual</span>
              <strong>{{ seleccionada.porcentajeAvance || 0 }}%</strong>
            </div>
            <div class="progress">
              <span class="progress-fill" [style.width.%]="seleccionada.porcentajeAvance || 0"></span>
            </div>
          </div>

          <div *ngIf="mensaje" class="alert alert-success" style="margin-top:1rem">{{ mensaje }}</div>
          <div *ngIf="error" class="alert alert-error" style="margin-top:1rem">{{ error }}</div>

          <h4 class="block-title">Registrar avance</h4>
          <div class="form-group">
            <label>Porcentaje de avance</label>
            <input class="input" [(ngModel)]="modelo.porcentajeAvance" type="number" min="0" max="100" />
          </div>
          <div class="form-group">
            <label>Actividades ejecutadas</label>
            <textarea class="input" [(ngModel)]="modelo.actividadesEjecutadas" rows="2"></textarea>
          </div>
          <div class="form-group">
            <label>Descripción de la solución</label>
            <textarea class="input" [(ngModel)]="modelo.solucionAplicada" rows="2"></textarea>
          </div>
          <button class="btn btn-primary btn-full" (click)="avance()">Registrar avance</button>

          <h4 class="block-title">Cerrar orden</h4>
          <div class="form-group">
            <label>Firma digital (base64 o texto)</label>
            <input class="input" [(ngModel)]="modelo.firmaDigital" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Nombre del firmante</label>
              <input class="input" [(ngModel)]="modelo.nombreFirmante" />
            </div>
            <div class="form-group">
              <label>Documento del firmante</label>
              <input class="input" [(ngModel)]="modelo.documentoFirmante" />
            </div>
          </div>
          <div class="check-row">
            <input type="checkbox" id="conformidad" [(ngModel)]="modelo.conformidad" />
            <label for="conformidad">Conformidad del ciudadano</label>
          </div>
          <button class="btn btn-primary btn-full" style="margin-top:1rem;"
                  [disabled]="(seleccionada.porcentajeAvance || 0) < 100"
                  (click)="cerrar()">Cerrar orden</button>
          <div *ngIf="(seleccionada.porcentajeAvance || 0) < 100" class="text-muted" style="margin-top:0.5rem;">
            Registre el avance al 100% para habilitar el cierre.
          </div>
        </div>
      </div>

      <div class="card" *ngIf="!seleccionada">
        <div class="card-body">
          <div class="empty-state">
            <div class="empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <path d="m14.5 5.5 3 3-1.5 1.5-3-3Z" /><path d="M14 8 4.5 17.5V20H7l9.5-9.5" />
                <path d="M16 4.5 17.5 3 21 6.5 19.5 8" />
              </svg>
            </div>
            <p>Seleccione una orden de la lista para registrar su avance o cerrarla.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .progress {
      height: 6px;
      width: 100%;
      min-width: 70px;
      background: #eef3f4;
      border-radius: 99px;
      overflow: hidden;
    }
    .progress-fill {
      display: block;
      height: 100%;
      background: var(--petrol-600);
      border-radius: 99px;
      transition: width 0.3s ease;
    }
    .progress-label {
      display: block;
      margin-top: 0.2rem;
      font-size: 0.65rem;
      color: var(--text-muted);
    }
    .fila-activa {
      background: #f3f8f9;
    }
    .order-summary {
      padding: 0.75rem 0.85rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--bg-subtle);
    }
    .order-summary-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.4rem;
      font-size: 0.75rem;
      color: var(--text-secondary);
    }
    .block-title {
      margin: 1.35rem 0 0.65rem 0;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
      font-size: 0.85rem;
    }
    .check-row {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.78rem;
      color: var(--text-secondary);
    }
    .check-row input {
      width: auto;
      margin: 0;
    }
    .empty-cell {
      text-align: center;
      color: var(--text-muted);
      padding: 1.75rem 1rem;
    }
  `]
})
export class OrdenesComponent {
  private api = inject(ApiService);
  ordenes: Orden[] = [];
  seleccionada: Orden | null = null;
  modelo: any = { porcentajeAvance: 0, actividadesEjecutadas: '', solucionAplicada: '', firmaDigital: '', nombreFirmante: '', documentoFirmante: '', conformidad: false };
  mensaje = '';
  error = '';

  constructor() { this.cargar(); }

  private cargar() {
    this.api.get<any>('/ordenes?size=100').subscribe({
      next: (d) => this.ordenes = (d?.content || []).filter((o: Orden) => o.estado !== 'CERRADA'),
      error: () => this.ordenes = []
    });
  }

  seleccionar(orden: Orden) {
    this.seleccionada = orden;
    this.modelo.porcentajeAvance = orden.porcentajeAvance || 0;
    this.mensaje = '';
    this.error = '';
  }

  avance() {
    if (!this.seleccionada) return;
    if (!this.modelo.actividadesEjecutadas?.trim() || !this.modelo.solucionAplicada?.trim()) { this.error = 'Describa las actividades y la solución aplicada'; return; }
    this.api.patch<Orden>(`/ordenes/${this.seleccionada.id}/avance`, {
      porcentajeAvance: this.modelo.porcentajeAvance,
      actividadesEjecutadas: this.modelo.actividadesEjecutadas,
      descripcionSolucion: this.modelo.solucionAplicada
    }).subscribe({
      next: (o) => { this.seleccionada = o; this.mensaje = `Avance registrado al ${o.porcentajeAvance}%`; this.error = ''; this.cargar(); },
      error: (err) => { this.error = err?.error?.message || 'Error al registrar el avance'; }
    });
  }

  cerrar() {
    if (!this.seleccionada) return;
    if (!this.modelo.solucionAplicada?.trim()) { this.error = 'La descripción de la solución es obligatoria para cerrar'; return; }
    this.api.post<any>(`/ordenes/${this.seleccionada.id}/cerrar`, {
      descripcionSolucion: this.modelo.solucionAplicada,
      firmaDigitalBase64: this.modelo.firmaDigital,
      nombreFirmante: this.modelo.nombreFirmante,
      documentoFirmante: this.modelo.documentoFirmante,
      conformidad: this.modelo.conformidad
    }).subscribe({
      next: (acta) => { this.mensaje = `Orden cerrada. Acta #${acta.id} enviada a revisión.`; this.error = ''; this.seleccionada = null; this.cargar(); },
      error: (err) => { this.error = err?.error?.message || 'Error al cerrar la orden'; }
    });
  }

  badgeEstado(estado: string): string {
    switch ((estado || '').toUpperCase()) {
      case 'CERRADA': return 'badge-success';
      case 'EN_EJECUCION':
      case 'EN_PROCESO': return 'badge-info';
      case 'ASIGNADA': return 'badge-secondary';
      case 'PENDIENTE': return 'badge-warning';
      default: return 'badge-estado';
    }
  }
}
