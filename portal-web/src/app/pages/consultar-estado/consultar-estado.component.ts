import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-consultar-estado',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Consultar estado</h3>
        <p class="subtitle">Consulta pública del avance de una incidencia por código de ticket</p>
      </div>
      <span class="badge badge-estado">CU-02</span>
    </div>

    <div class="layout-split">
      <div class="card">
        <div class="card-header">
          <h4>Consulta por código de ticket</h4>
        </div>
        <div class="card-body">
          <div class="form-group">
            <label>Código de ticket</label>
            <input class="input" [(ngModel)]="ticket" placeholder="Ej: INC-20261209-00001" (keyup.enter)="consultar()" />
          </div>
          <button class="btn btn-primary" (click)="consultar()" [disabled]="consultando">
            {{ consultando ? 'Consultando...' : 'Consultar' }}
          </button>

          <div *ngIf="error" class="alert alert-error" style="margin-top:1rem">{{ error }}</div>

          <div *ngIf="incidencia" class="detalle">
            <div class="detalle-header">
              <code>{{ incidencia.codigoTicket }}</code>
              <span class="badge" [class]="badgeEstado(incidencia.estado)">{{ incidencia.estado }}</span>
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
                <dd>{{ incidencia.fechaRegistro | date:'dd/MM/yy HH:mm' }}</dd>
              </div>
              <div>
                <dt>Límite SLA</dt>
                <dd>{{ incidencia.fechaLimiteSla ? (incidencia.fechaLimiteSla | date:'dd/MM/yy HH:mm') : '—' }}</dd>
              </div>
              <div *ngIf="incidencia.fechaCierre">
                <dt>Fecha de cierre</dt>
                <dd>{{ incidencia.fechaCierre | date:'dd/MM/yy HH:mm' }}</dd>
              </div>
            </dl>

            <div class="detalle-descripcion">
              <strong>Descripción</strong>
              <p>{{ incidencia.descripcion }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h4>¿Cómo consultar?</h4>
        </div>
        <div class="card-body">
          <ol class="guide">
            <li>
              <span class="guide-num">1</span>
              <div>
                <strong>Ubique su ticket</strong>
                <p>El código se entrega al registrar la incidencia y tiene el formato INC-AAAAMMDD-00000.</p>
              </div>
            </li>
            <li>
              <span class="guide-num">2</span>
              <div>
                <strong>Ingrese el código</strong>
                <p>Escríbalo tal cual figura en la constancia, sin espacios adicionales.</p>
              </div>
            </li>
            <li>
              <span class="guide-num">3</span>
              <div>
                <strong>Revise el estado</strong>
                <p>Verá la prioridad, el tipo de incidencia, las fechas y la descripción del reporte.</p>
              </div>
            </li>
          </ol>
          <div class="note">
            La consulta por ticket es pública y no requiere iniciar sesión.
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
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
      margin-bottom: 0.85rem;
    }
    .detalle-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 0.75rem;
      margin: 0 0 1rem 0;
    }
    .detalle-grid dt {
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .detalle-grid dd {
      margin: 0.15rem 0 0 0;
      font-weight: 600;
      font-size: 0.8rem;
      color: var(--text-primary);
    }
    .detalle-descripcion {
      padding-top: 0.85rem;
      border-top: 1px solid var(--border);
    }
    .detalle-descripcion strong {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
    }
    .detalle-descripcion p {
      margin: 0.3rem 0 0 0;
      color: var(--text-secondary);
      font-size: 0.8rem;
    }
    .guide {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .guide li {
      display: flex;
      gap: 0.7rem;
    }
    .guide-num {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--primary-light);
      color: var(--petrol-700);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.68rem;
      font-weight: 700;
      flex-shrink: 0;
    }
    .guide strong {
      display: block;
      font-size: 0.78rem;
      color: var(--text-primary);
    }
    .guide p {
      margin: 0.15rem 0 0 0;
      font-size: 0.72rem;
      line-height: 1.5;
      color: var(--text-muted);
    }
    .note {
      margin-top: 1rem;
      padding-top: 0.85rem;
      border-top: 1px solid var(--border);
      font-size: 0.7rem;
      color: var(--text-muted);
    }
  `]
})
export class ConsultarEstadoComponent {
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
      next: (d: any) => { this.incidencia = d; this.consultando = false; },
      error: () => {
        this.incidencia = null;
        this.error = 'No se encontró una incidencia con ese código de ticket';
        this.consultando = false;
      }
    });
  }

  badgeEstado(estado: string): string {
    switch ((estado || '').toUpperCase()) {
      case 'CERRADA': return 'badge-success';
      case 'EN_REVISION': return 'badge-warning';
      case 'EN_PROCESO': return 'badge-info';
      case 'ASIGNADA': return 'badge-secondary';
      default: return 'badge-estado';
    }
  }
}
