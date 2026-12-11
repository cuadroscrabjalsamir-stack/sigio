import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Reportes e indicadores</h3>
        <p class="subtitle">Consulta del desempeño operativo y cumplimiento de SLA</p>
      </div>
      <div class="topbar-actions">
        <span class="badge badge-estado">CU-08</span>
      </div>
    </div>

    <div class="card">
      <div class="card-body filter-bar">
        <div class="form-group">
          <label>Período</label>
          <input class="input" type="month" [(ngModel)]="periodo" name="periodo" />
        </div>
        <div class="form-group">
          <label>Tipo de reporte</label>
          <select class="input" [(ngModel)]="reporteTipo" name="reporteTipo">
            <option value="incidencias">Incidencias</option>
            <option value="indicadores">Indicadores</option>
          </select>
        </div>
        <button class="btn btn-primary" (click)="exportar()" [disabled]="exportando">
          {{ exportando ? 'Generando...' : 'Exportar PDF' }}
        </button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-info">
          <h4>Total de incidencias</h4>
          <p>{{ valor('Total de incidencias') | number:'1.0-0' }}</p>
          <span class="kpi-delta">Registradas en el sistema</span>
        </div>
        <span class="kpi-icon primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 6h16M4 12h16M4 18h10" />
          </svg>
        </span>
      </div>

      <div class="kpi-card">
        <div class="kpi-info">
          <h4>Incidencias cerradas</h4>
          <p>{{ valor('Incidencias cerradas') | number:'1.0-0' }}</p>
          <span class="kpi-delta">Atendidas y aprobadas</span>
        </div>
        <span class="kpi-icon success">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.5 2.5 4.5-5" />
          </svg>
        </span>
      </div>

      <div class="kpi-card">
        <div class="kpi-info">
          <h4>Cumplimiento SLA</h4>
          <p>{{ valor('Cumplimiento SLA') | number:'1.0-1' }}%</p>
          <span class="kpi-delta">Dentro del tiempo comprometido</span>
        </div>
        <span class="kpi-icon secondary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
          </svg>
        </span>
      </div>

      <div class="kpi-card">
        <div class="kpi-info">
          <h4>Vencidas SLA</h4>
          <p>{{ valor('Incidencias vencidas (SLA)') | number:'1.0-0' }}</p>
          <span class="kpi-delta">Fuera del tiempo comprometido</span>
        </div>
        <span class="kpi-icon danger">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9 2.6 17.4A1.5 1.5 0 0 0 3.9 20h16.2a1.5 1.5 0 0 0 1.3-2.6L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
        </span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h4>Detalle de indicadores</h4>
        <span class="text-muted">Datos consolidados del sistema</span>
      </div>
      <div class="card-body" style="padding:0;">
        <table class="table">
          <thead>
            <tr><th>Métrica</th><th>Valor</th><th>Unidad</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let i of indicadores">
              <td>{{ i.metrica }}</td>
              <td><strong>{{ i.valor | number:'1.0-2' }}</strong></td>
              <td class="text-muted">{{ i.unidad }}</td>
            </tr>
            <tr *ngIf="indicadores.length === 0">
              <td colspan="3" class="empty-cell">No hay indicadores disponibles.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div *ngIf="mensaje" class="alert alert-success">{{ mensaje }}</div>
    <div *ngIf="error" class="alert alert-error">{{ error }}</div>
  `,
  styles: [`
    .filter-bar {
      display: flex;
      align-items: flex-end;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .filter-bar .form-group {
      margin-bottom: 0;
      min-width: 190px;
      flex: 1;
      max-width: 260px;
    }
    .empty-cell {
      text-align: center;
      color: var(--text-muted);
      padding: 1.75rem 1rem;
    }
  `]
})
export class ReportesComponent {
  private api = inject(ApiService);
  indicadores: any[] = [];
  reporteTipo = 'indicadores';
  periodo = '';
  mensaje = '';
  error = '';
  exportando = false;

  constructor() {
    this.api.get<any[]>('/reportes/indicadores').subscribe({
      next: (d) => this.indicadores = d || [],
      error: () => this.indicadores = []
    });
  }

  valor(metrica: string): number {
    return Number(this.indicadores.find((i) => i.metrica === metrica)?.valor || 0);
  }

  exportar() {
    this.exportando = true;
    this.api.getBlob(`/reportes/export/pdf?tipo=${this.reporteTipo}&periodo=${this.periodo}`).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `reporte_${this.reporteTipo}_${this.periodo || 'todos'}.pdf`;
        enlace.click();
        URL.revokeObjectURL(url);
        this.mensaje = 'Reporte exportado correctamente';
        this.error = '';
        this.exportando = false;
      },
      error: () => {
        this.error = 'Error al exportar reporte';
        this.mensaje = '';
        this.exportando = false;
      }
    });
  }
}
