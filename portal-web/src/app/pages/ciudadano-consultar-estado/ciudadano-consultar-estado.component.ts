import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-ciudadano-consultar-estado',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Consultar Estado de una Incidencia</h3>
        <p class="subtitle">Consulte el avance de un reporte con su código de ticket</p>
      </div>
      <a routerLink="/ciudadano/dashboard" class="btn btn-secondary btn-sm">← Volver al panel</a>
    </div>

    <div class="card" style="max-width:600px;">
      <div class="card-header">
        <h4>Consulta por código de ticket</h4>
      </div>
      <div class="card-body">
        <p class="text-muted" style="margin-bottom:1rem;">
          Ingrese el código de ticket que se le entregó al registrar su incidencia.
        </p>

        <div class="form-group">
          <label>Código de ticket</label>
          <input class="input" [(ngModel)]="ticket" placeholder="Ej: INC-20261209-00001" (keyup.enter)="consultar()" />
        </div>
        <button class="btn btn-primary btn-full" (click)="consultar()" [disabled]="consultando">
          {{ consultando ? 'Consultando...' : 'Consultar' }}
        </button>

        <div *ngIf="error" class="alert alert-error" style="margin-top:1rem">{{ error }}</div>

        <div *ngIf="incidencia" class="detalle">
          <div class="detalle-header">
            <code>{{ incidencia.codigoTicket }}</code>
            <span class="badge" [class]="getBadgeClass(incidencia.estado)">{{ incidencia.estado }}</span>
          </div>

          <dl class="detalle-grid">
            <div>
              <dt>Prioridad</dt>
              <dd>{{ incidencia.prioridad }}</dd>
            </div>
            <div>
              <dt>Tipo</dt>
              <dd>{{ incidencia.tipo }}</dd>
            </div>
            <div>
              <dt>Fecha de registro</dt>
              <dd>{{ incidencia.fechaRegistro | date:'short' }}</dd>
            </div>
            <div>
              <dt>Límite SLA</dt>
              <dd>{{ incidencia.fechaLimiteSla ? (incidencia.fechaLimiteSla | date:'short') : '—' }}</dd>
            </div>
            <div *ngIf="incidencia.fechaCierre">
              <dt>Fecha de cierre</dt>
              <dd>{{ incidencia.fechaCierre | date:'short' }}</dd>
            </div>
          </dl>

          <div class="detalle-descripcion">
            <strong>Descripción</strong>
            <p>{{ incidencia.descripcion }}</p>
          </div>
        </div>

        <div class="ayuda">
          ¿Desea ver todas sus incidencias?
          <a routerLink="/ciudadano/mis-incidencias">Ir a Mis Incidencias</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .subtitle {
      margin: 0.25rem 0 0 0;
      color: var(--text-secondary);
      font-size: 0.9rem;
    }
    .detalle {
      margin-top: 1.25rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 1rem;
      background: var(--bg-subtle);
    }
    .detalle-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
    }
    .detalle-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 0.75rem;
      margin: 0 0 1rem 0;
    }
    .detalle-grid dt {
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: var(--text-muted);
    }
    .detalle-grid dd {
      margin: 0.125rem 0 0 0;
      font-weight: 600;
      color: var(--text-primary);
    }
    .detalle-descripcion p {
      margin: 0.25rem 0 0 0;
      color: var(--text-secondary);
    }
    .ayuda {
      margin-top: 1.25rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    .ayuda a {
      color: var(--primary);
      font-weight: 600;
    }
    code {
      background: var(--primary-light);
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.9rem;
      color: var(--primary-dark);
      font-weight: 700;
    }
  `]
})
export class CiudadanoConsultarEstadoComponent {
  private api = inject(ApiService);
  ticket = '';
  incidencia: any = null;
  consultando = false;
  error = '';

  consultar() {
    if (!this.ticket.trim()) {
      this.error = 'Ingrese un código de ticket';
      return;
    }
    this.incidencia = null;
    this.error = '';
    this.consultando = true;

    this.api.get(`/incidencias/codigo/${this.ticket.trim()}`).subscribe({
      next: (d: any) => {
        this.incidencia = d;
        this.consultando = false;
      },
      error: () => {
        this.incidencia = null;
        this.error = 'No se encontró una incidencia con ese código de ticket';
        this.consultando = false;
      }
    });
  }

  getBadgeClass(estado: string): string {
    switch (estado?.toUpperCase()) {
      case 'CERRADA': return 'badge-success';
      case 'EN_REVISION': return 'badge-warning';
      case 'EN_PROCESO':
      case 'ASIGNADA': return 'badge-secondary';
      default: return 'badge-estado';
    }
  }
}
