import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface Incidencia { id: number; codigoTicket: string; estado: string; }
interface Cuadrilla { id: number; codigo: string; nombre: string; especialidad?: string; }

@Component({
  selector: 'app-asignar-cuadrilla',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Asignación de cuadrillas</h3>
        <p class="subtitle">Vincule una incidencia registrada con la cuadrilla disponible</p>
      </div>
      <span class="badge badge-estado">{{ incidencias.length }} pendientes</span>
    </div>

    <div class="layout-split">
      <div class="card">
        <div class="card-header">
          <h4>Nueva asignación</h4>
        </div>
        <div class="card-body">
          <div class="form-group">
            <label>Incidencia pendiente</label>
            <select class="input" [(ngModel)]="modelo.incidenciaId" name="incidenciaId">
              <option [ngValue]="null">Seleccione una incidencia</option>
              <option *ngFor="let i of incidencias" [ngValue]="i.id">{{ i.codigoTicket }} ({{ i.estado }})</option>
            </select>
          </div>
          <div class="form-group">
            <label>Cuadrilla disponible</label>
            <select class="input" [(ngModel)]="modelo.cuadrillaId" name="cuadrillaId">
              <option [ngValue]="null">Seleccione una cuadrilla</option>
              <option *ngFor="let c of cuadrillas" [ngValue]="c.id">{{ c.codigo }} - {{ c.nombre }} ({{ c.especialidad }})</option>
            </select>
          </div>

          <div *ngIf="mensaje" class="alert alert-success">{{ mensaje }}</div>
          <div *ngIf="error" class="alert alert-error">{{ error }}</div>

          <button class="btn btn-primary" (click)="asignar()" [disabled]="!modelo.incidenciaId || !modelo.cuadrillaId">
            Asignar cuadrilla
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h4>Resumen de la asignación</h4>
        </div>
        <div class="card-body">
          <dl class="summary">
            <div>
              <dt>Incidencia</dt>
              <dd>{{ incidenciaSeleccionada?.codigoTicket || 'Sin seleccionar' }}</dd>
            </div>
            <div>
              <dt>Cuadrilla</dt>
              <dd>{{ cuadrillaSeleccionada?.nombre || 'Sin seleccionar' }}</dd>
            </div>
            <div>
              <dt>Especialidad</dt>
              <dd>{{ cuadrillaSeleccionada?.especialidad || '—' }}</dd>
            </div>
          </dl>
          <div class="note">
            Al confirmar se genera la orden de trabajo y se notifica a la cuadrilla asignada.
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .summary {
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.8rem;
    }
    .summary dt {
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .summary dd {
      margin: 0.15rem 0 0 0;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    .note {
      margin-top: 1rem;
      padding-top: 0.85rem;
      border-top: 1px solid var(--border);
      font-size: 0.7rem;
      line-height: 1.5;
      color: var(--text-muted);
    }
  `]
})
export class AsignarCuadrillaComponent {
  private api = inject(ApiService);
  incidencias: Incidencia[] = [];
  cuadrillas: Cuadrilla[] = [];
  modelo: any = { incidenciaId: null, cuadrillaId: null };
  mensaje = '';
  error = '';

  constructor() { this.cargar(); }

  get incidenciaSeleccionada(): Incidencia | undefined {
    return this.incidencias.find((i) => i.id === Number(this.modelo.incidenciaId));
  }

  get cuadrillaSeleccionada(): Cuadrilla | undefined {
    return this.cuadrillas.find((c) => c.id === Number(this.modelo.cuadrillaId));
  }

  private cargar() {
    this.api.get<any>('/incidencias?estado=REGISTRADA&size=100').subscribe({
      next: (d) => this.incidencias = d?.content || [],
      error: () => this.incidencias = []
    });
    this.api.get<Cuadrilla[]>('/cuadrillas').subscribe({
      next: (d) => this.cuadrillas = d || [],
      error: () => this.cuadrillas = []
    });
  }

  asignar() {
    this.api.post('/ordenes/asignar', { incidenciaId: this.modelo.incidenciaId, cuadrillaId: this.modelo.cuadrillaId }).subscribe({
      next: (d: any) => {
        this.mensaje = 'Orden asignada: ' + d.numeroOrden;
        this.error = '';
        this.modelo = { incidenciaId: null, cuadrillaId: null };
        this.cargar();
      },
      error: (err) => { this.error = err?.error?.message || 'Error al asignar la cuadrilla'; }
    });
  }
}
