import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

interface Incidencia {
  id: number;
  codigoTicket: string;
  estado: string;
  prioridad: string;
  tipo: string;
  fechaRegistro: string;
  fechaLimiteSla?: string;
  fechaCierre?: string;
}

interface DiaSerie {
  etiqueta: string;
  creadas: number;
  cerradas: number;
  creadasPct: number;
  cerradasPct: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard">
      <div class="topbar-section">
        <div>
          <h3>Panel operativo</h3>
          <p class="subtitle">Resumen de la operación al {{ hoy | date:'dd/MM/yyyy, HH:mm' }}</p>
        </div>
        <div class="topbar-actions">
          <a routerLink="/reportes" class="btn btn-secondary">Exportar</a>
          <a routerLink="/incidencias" class="btn btn-primary">Registrar incidencia</a>
        </div>
      </div>

      <!-- KPIs -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-info">
            <h4>Incidencias abiertas</h4>
            <p>{{ abiertas }}</p>
            <span class="kpi-delta">{{ total }} registradas en total</span>
          </div>
          <span class="kpi-icon primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 6h16M4 12h16M4 18h10" />
            </svg>
          </span>
        </div>

        <div class="kpi-card">
          <div class="kpi-info">
            <h4>En proceso</h4>
            <p>{{ enProceso }}</p>
            <span class="kpi-delta">Asignadas o en ejecución</span>
          </div>
          <span class="kpi-icon secondary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
            </svg>
          </span>
        </div>

        <div class="kpi-card">
          <div class="kpi-info">
            <h4>Cerradas hoy</h4>
            <p>{{ cerradasHoy }}</p>
            <span class="kpi-delta">{{ cerradas }} cerradas acumuladas</span>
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
            <p>{{ sla | number:'1.0-1' }}%</p>
            <span class="kpi-delta" [class.down]="vencidas > 0">{{ vencidas }} vencidas</span>
          </div>
          <span class="kpi-icon" [class.danger]="sla < 90" [class.accent]="sla >= 90">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
            </svg>
          </span>
        </div>
      </div>

      <!-- Gráficos -->
      <div class="chart-grid">
        <section class="card chart-card">
          <div class="card-header">
            <h4>Incidencias por día</h4>
            <span class="chart-note">Últimos 7 días</span>
          </div>
          <div class="card-body">
            <div class="bar-chart">
              <div class="bar-grid">
                <span></span><span></span><span></span><span></span>
              </div>
              <div class="bar-columns">
                <div class="bar-col" *ngFor="let dia of serie">
                  <div class="bar-track">
                    <span class="bar bar-creadas" *ngIf="dia.creadas > 0" [style.height.%]="dia.creadasPct" [title]="dia.creadas + ' creadas'"></span>
                    <span class="bar bar-cerradas" *ngIf="dia.cerradas > 0" [style.height.%]="dia.cerradasPct" [title]="dia.cerradas + ' cerradas'"></span>
                  </div>
                  <span class="bar-label">{{ dia.etiqueta }}</span>
                </div>
              </div>
            </div>
            <div class="chart-legend">
              <span><i class="dot dot-creadas"></i> Creadas</span>
              <span><i class="dot dot-cerradas"></i> Cerradas</span>
            </div>
          </div>
        </section>

        <section class="card chart-card">
          <div class="card-header">
            <h4>Estado de las incidencias</h4>
          </div>
          <div class="card-body donut-body">
            <div class="donut" [style.background]="donutFondo">
              <div class="donut-hole">
                <strong>{{ totalLista }}</strong>
                <span>incidencias</span>
              </div>
            </div>
            <ul class="donut-legend">
              <li><i class="dot dot-abiertas"></i> Registradas <strong>{{ pct(abiertasLista) }}%</strong></li>
              <li><i class="dot dot-asignadas"></i> Asignadas <strong>{{ pct(asignadasLista) }}%</strong></li>
              <li><i class="dot dot-proceso"></i> En proceso <strong>{{ pct(procesoLista) }}%</strong></li>
              <li><i class="dot dot-cerradas-donut"></i> Cerradas <strong>{{ pct(cerradasLista) }}%</strong></li>
            </ul>
          </div>
        </section>
      </div>

      <!-- Incidencias recientes -->
      <section class="card">
        <div class="card-header">
          <h4>Incidencias recientes</h4>
          <a routerLink="/ver-incidencias" class="link-small">Ver todas</a>
        </div>
        <div class="card-body" style="padding:0;">
          <table class="table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Tipo</th>
                <th>Prioridad</th>
                <th>Estado</th>
                <th>Registrada</th>
                <th>Límite SLA</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let inc of recientes">
                <td><code>{{ inc.codigoTicket }}</code></td>
                <td>{{ inc.tipo }}</td>
                <td><span class="badge" [class]="badgePrioridad(inc.prioridad)">{{ inc.prioridad }}</span></td>
                <td><span class="badge" [class]="badgeEstado(inc.estado)">{{ inc.estado }}</span></td>
                <td class="text-muted">{{ inc.fechaRegistro | date:'dd/MM/yy HH:mm' }}</td>
                <td class="text-muted">{{ inc.fechaLimiteSla ? (inc.fechaLimiteSla | date:'dd/MM/yy HH:mm') : '—' }}</td>
              </tr>
              <tr *ngIf="!cargando && recientes.length === 0">
                <td colspan="6" class="empty-cell">Aún no hay incidencias registradas.</td>
              </tr>
              <tr *ngIf="cargando">
                <td colspan="6" class="empty-cell">Cargando incidencias...</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .dashboard {
      max-width: 1280px;
      margin: 0 auto;
    }

    .chart-grid {
      display: grid;
      grid-template-columns: 1.65fr 1fr;
      gap: 1rem;
      margin-bottom: 1.25rem;
    }

    .chart-card {
      margin-bottom: 0;
      display: flex;
      flex-direction: column;
    }

    .chart-card .card-body {
      flex: 1;
    }

    .chart-note {
      font-size: 0.68rem;
      font-weight: 500;
      color: var(--text-muted);
    }

    .bar-chart {
      position: relative;
      height: 170px;
      margin-bottom: 0.75rem;
    }

    .bar-grid {
      position: absolute;
      inset: 0 0 22px 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      pointer-events: none;
    }

    .bar-grid span {
      border-top: 1px dashed #e8eef0;
    }

    .bar-columns {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: stretch;
      gap: 0.5rem;
      padding: 0 0.25rem;
    }

    .bar-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      gap: 0.35rem;
    }

    .bar-track {
      flex: 1;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      gap: 4px;
      min-height: 0;
    }

    .bar {
      width: 40%;
      max-width: 22px;
      border-radius: 3px 3px 0 0;
      min-height: 2px;
      transition: height 0.35s ease;
    }

    .bar-creadas { background: var(--petrol-600); }
    .bar-cerradas { background: #a7cfd7; }

    .bar-label {
      text-align: center;
      font-size: 0.65rem;
      color: var(--text-muted);
      text-transform: capitalize;
    }

    .chart-legend {
      display: flex;
      gap: 1.1rem;
      font-size: 0.7rem;
      color: var(--text-secondary);
    }

    .chart-legend span {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }

    .dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 2px;
      flex-shrink: 0;
    }

    .dot-creadas { background: var(--petrol-600); }
    .dot-cerradas { background: #a7cfd7; }
    .dot-abiertas { background: var(--petrol-700); }
    .dot-asignadas { background: #2f8fa3; }
    .dot-proceso { background: #8fc3cf; }
    .dot-cerradas-donut { background: #b9d6dc; }

    .donut-body {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .donut {
      width: 132px;
      height: 132px;
      border-radius: 50%;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }

    .donut-hole {
      width: 82px;
      height: 82px;
      border-radius: 50%;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      line-height: 1.1;
    }

    .donut-hole strong {
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: -0.03em;
    }

    .donut-hole span {
      font-size: 0.6rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .donut-legend {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      font-size: 0.72rem;
      color: var(--text-secondary);
      flex: 1;
    }

    .donut-legend li {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    .donut-legend strong {
      margin-left: auto;
      color: var(--text-primary);
      font-weight: 600;
    }

    .empty-cell {
      text-align: center;
      color: var(--text-muted);
      padding: 1.5rem 1rem;
      font-size: 0.78rem;
    }

    @media (max-width: 900px) {
      .chart-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent {
  private api = inject(ApiService);

  hoy = new Date();
  cargando = true;

  total = 0;
  cerradas = 0;
  vencidas = 0;
  sla = 0;

  abiertas = 0;
  enProceso = 0;
  cerradasHoy = 0;

  serie: DiaSerie[] = [];
  recientes: Incidencia[] = [];

  totalLista = 0;
  abiertasLista = 0;
  asignadasLista = 0;
  procesoLista = 0;
  cerradasLista = 0;

  constructor() {
    this.cargarIndicadores();
    this.cargarIncidencias();
  }

  private cargarIndicadores() {
    this.api.get<any[]>('/dashboard/kpis').subscribe({
      next: (datos) => {
        const valor = (metrica: string) =>
          Number((datos || []).find((i) => i.metrica === metrica)?.valor || 0);

        this.total = valor('Total de incidencias');
        this.cerradas = valor('Incidencias cerradas');
        this.vencidas = valor('Incidencias vencidas (SLA)');
        this.sla = valor('Cumplimiento SLA');
        this.abiertas = Math.max(this.total - this.cerradas, 0);
      },
      error: () => {
        this.total = 0;
        this.cerradas = 0;
        this.vencidas = 0;
        this.sla = 0;
        this.abiertas = 0;
      }
    });
  }

  private cargarIncidencias() {
    this.api.get<any>('/incidencias?size=200&sort=fechaRegistro,desc').subscribe({
      next: (d) => {
        const lista: Incidencia[] = d?.content || [];
        this.procesarLista(lista);
        this.cargando = false;
      },
      error: () => {
        this.procesarLista([]);
        this.cargando = false;
      }
    });
  }

  private procesarLista(lista: Incidencia[]) {
    this.recientes = lista.slice(0, 6);
    this.totalLista = lista.length;

    this.abiertasLista = lista.filter((i) => i.estado === 'REGISTRADA').length;
    this.asignadasLista = lista.filter((i) => i.estado === 'ASIGNADA').length;
    this.procesoLista = lista.filter((i) => i.estado === 'EN_PROCESO' || i.estado === 'EN_REVISION').length;
    this.cerradasLista = lista.filter((i) => i.estado === 'CERRADA').length;

    this.enProceso = this.asignadasLista + this.procesoLista;

    const hoyClave = this.claveDia(new Date());
    this.cerradasHoy = lista.filter(
      (i) => i.estado === 'CERRADA' && i.fechaCierre && this.claveDia(new Date(i.fechaCierre)) === hoyClave
    ).length;

    this.calcularSerie(lista);
  }

  private calcularSerie(lista: Incidencia[]) {
    const dias: { clave: string; fecha: Date }[] = [];
    const hoy = new Date();
    for (let i = 6; i >= 0; i--) {
      const fecha = new Date(hoy);
      fecha.setDate(hoy.getDate() - i);
      dias.push({ clave: this.claveDia(fecha), fecha });
    }

    const creadas = new Map<string, number>();
    const cerradas = new Map<string, number>();
    for (const inc of lista) {
      if (inc.fechaRegistro) {
        const k = this.claveDia(new Date(inc.fechaRegistro));
        creadas.set(k, (creadas.get(k) || 0) + 1);
      }
      if (inc.fechaCierre) {
        const k = this.claveDia(new Date(inc.fechaCierre));
        cerradas.set(k, (cerradas.get(k) || 0) + 1);
      }
    }

    const valores = dias.flatMap((d) => [creadas.get(d.clave) || 0, cerradas.get(d.clave) || 0]);
    const maximo = Math.max(...valores, 1);

    this.serie = dias.map((dia) => {
      const c = creadas.get(dia.clave) || 0;
      const ce = cerradas.get(dia.clave) || 0;
      return {
        etiqueta: dia.fecha.toLocaleDateString('es-PE', { weekday: 'short' }),
        creadas: c,
        cerradas: ce,
        creadasPct: Math.round((c / maximo) * 100),
        cerradasPct: Math.round((ce / maximo) * 100)
      };
    });
  }

  private claveDia(fecha: Date): string {
    const anio = fecha.getFullYear();
    const mes = `${fecha.getMonth() + 1}`.padStart(2, '0');
    const dia = `${fecha.getDate()}`.padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  pct(valor: number): number {
    if (!this.totalLista) {
      return 0;
    }
    return Math.round((valor / this.totalLista) * 100);
  }

  get donutFondo(): string {
    if (!this.totalLista) {
      return 'conic-gradient(#e8eef0 0% 100%)';
    }
    const a = this.pct(this.abiertasLista);
    const b = a + this.pct(this.asignadasLista);
    const c = b + this.pct(this.procesoLista);
    return `conic-gradient(var(--petrol-700) 0% ${a}%, #2f8fa3 ${a}% ${b}%, #8fc3cf ${b}% ${c}%, #d9e7ea ${c}% 100%)`;
  }

  badgePrioridad(prioridad: string): string {
    switch ((prioridad || '').toUpperCase()) {
      case 'ALTA': return 'badge-danger';
      case 'MEDIA': return 'badge-warning';
      case 'BAJA': return 'badge-success';
      default: return 'badge-estado';
    }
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
