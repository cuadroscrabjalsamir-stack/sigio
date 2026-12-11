import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

interface Incidencia {
  id: number;
  codigoTicket: string;
  estado: string;
  tipo: string;
  fechaRegistro: string;
}

@Component({
  selector: 'app-ciudadano-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="citizen-dashboard">
      <!-- Bienvenida -->
      <section class="welcome-card">
        <div class="welcome-text">
          <span class="welcome-eyebrow">Portal ciudadano</span>
          <h2>Hola, {{ usuario }}</h2>
          <p>
            Desde este panel puede reportar una incidencia de agua o saneamiento,
            consultar el estado de un ticket y revisar el historial de sus reportes.
          </p>
        </div>
        <a routerLink="/ciudadano/registrar-incidencia" class="btn btn-light">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Reportar incidencia
        </a>
      </section>

      <!-- Resumen personal -->
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-info">
            <h4>Mis reportes</h4>
            <p>{{ total }}</p>
            <span class="kpi-delta">Incidencias registradas</span>
          </div>
          <span class="kpi-icon primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
              <rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 10h6M9 14h6M9 18h4" />
            </svg>
          </span>
        </div>
        <div class="kpi-card">
          <div class="kpi-info">
            <h4>En atención</h4>
            <p>{{ enProceso }}</p>
            <span class="kpi-delta">En revisión o ejecución</span>
          </div>
          <span class="kpi-icon accent">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
            </svg>
          </span>
        </div>
        <div class="kpi-card">
          <div class="kpi-info">
            <h4>Atendidas</h4>
            <p>{{ cerradas }}</p>
            <span class="kpi-delta">Incidencias cerradas</span>
          </div>
          <span class="kpi-icon success">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.5 2.5 4.5-5" />
            </svg>
          </span>
        </div>
      </section>

      <!-- Accesos del portal -->
      <section class="access-section">
        <h3 class="section-title">¿Qué desea hacer?</h3>
        <div class="access-grid">
          <a routerLink="/ciudadano/mis-incidencias" class="access-card">
            <span class="access-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h4" />
              </svg>
            </span>
            <div class="access-info">
              <h4>Mis incidencias</h4>
              <p>Revise el historial y el estado de las incidencias que usted reportó.</p>
            </div>
            <span class="access-arrow">→</span>
          </a>

          <a routerLink="/ciudadano/registrar-incidencia" class="access-card">
            <span class="access-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M12 8v8M8 12h8" />
              </svg>
            </span>
            <div class="access-info">
              <h4>Reportar incidencia</h4>
              <p>Registre una fuga, falta de agua u otro problema en su zona.</p>
            </div>
            <span class="access-arrow">→</span>
          </a>

          <a routerLink="/ciudadano/consultar-estado" class="access-card">
            <span class="access-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" />
              </svg>
            </span>
            <div class="access-info">
              <h4>Consultar estado</h4>
              <p>Ingrese el código de ticket para conocer el avance de su reporte.</p>
            </div>
            <span class="access-arrow">→</span>
          </a>
        </div>
      </section>

      <!-- Últimos reportes -->
      <section class="card">
        <div class="card-header">
          <h4>Últimos reportes</h4>
          <a routerLink="/ciudadano/mis-incidencias" class="link-small">Ver todos</a>
        </div>
        <div class="card-body" style="padding:0;">
          <div *ngIf="cargando" class="text-muted" style="padding:1.25rem;">Cargando sus incidencias...</div>

          <table class="table" *ngIf="!cargando && ultimas.length > 0">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let inc of ultimas">
                <td><code>{{ inc.codigoTicket }}</code></td>
                <td>{{ inc.tipo }}</td>
                <td><span class="badge" [class]="getBadgeClass(inc.estado)">{{ inc.estado }}</span></td>
                <td class="text-muted">{{ inc.fechaRegistro | date:'dd/MM/yy HH:mm' }}</td>
              </tr>
            </tbody>
          </table>

          <div *ngIf="!cargando && ultimas.length === 0" class="empty-state">
            <div class="empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 13h4l1.5 2.5h5L16 13h4" />
                <path d="M5.5 4.5h13l1.5 8.5v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5l2.5-8.5Z" />
              </svg>
            </div>
            <p>Aún no ha reportado ninguna incidencia.</p>
            <a routerLink="/ciudadano/registrar-incidencia" class="btn btn-primary btn-sm">
              Reportar mi primera incidencia
            </a>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .citizen-dashboard {
      max-width: 1120px;
      margin: 0 auto;
    }

    .welcome-card {
      position: relative;
      overflow: hidden;
      background:
        radial-gradient(110% 140% at 105% -20%, rgba(28, 181, 203, 0.28) 0%, rgba(28, 181, 203, 0) 55%),
        linear-gradient(120deg, var(--petrol-700) 0%, var(--petrol-800) 100%);
      color: #ffffff;
      border-radius: var(--radius);
      padding: 1.75rem 2rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      margin-bottom: 1.25rem;
    }

    .welcome-card::after {
      content: '';
      position: absolute;
      width: 260px;
      height: 260px;
      right: -80px;
      bottom: -150px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.1);
      pointer-events: none;
    }

    .welcome-eyebrow {
      display: inline-block;
      margin-bottom: 0.35rem;
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--accent);
    }

    .welcome-card h2 {
      color: #ffffff;
      margin: 0 0 0.45rem 0;
      font-size: 1.5rem;
      letter-spacing: -0.02em;
    }

    .welcome-card p {
      margin: 0;
      max-width: 560px;
      color: rgba(255, 255, 255, 0.78);
      font-size: 0.82rem;
      line-height: 1.6;
    }

    .btn-light {
      position: relative;
      z-index: 1;
      background: #ffffff;
      color: var(--petrol-700);
      border-color: #ffffff;
      white-space: nowrap;
    }

    .btn-light:hover {
      background: #eaf4f6;
      border-color: #eaf4f6;
    }

    .access-section {
      margin-top: 1.4rem;
      margin-bottom: 0.35rem;
    }

    .access-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 0.85rem;
      margin-bottom: 1.25rem;
    }

    .access-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1rem 1.1rem;
      display: flex;
      align-items: center;
      gap: 0.85rem;
      box-shadow: var(--shadow-sm);
      transition: var(--transition);
    }

    .access-card:hover {
      border-color: var(--border-strong);
      box-shadow: var(--shadow);
      transform: translateY(-2px);
    }

    .access-icon {
      width: 38px;
      height: 38px;
      border-radius: 9px;
      background: var(--primary-light);
      color: var(--petrol-600);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .access-card:nth-child(2) .access-icon {
      background: var(--accent-soft);
      color: var(--petrol-500);
    }

    .access-card:nth-child(3) .access-icon {
      background: var(--info-light);
      color: var(--info);
    }

    .access-icon svg {
      width: 17px;
      height: 17px;
      stroke-width: 1.8;
    }

    .access-info h4 {
      margin: 0;
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .access-info p {
      margin: 0.2rem 0 0 0;
      font-size: 0.72rem;
      line-height: 1.45;
      color: var(--text-muted);
    }

    .access-arrow {
      margin-left: auto;
      color: var(--text-muted);
      font-weight: 700;
    }

    .access-card:hover .access-arrow {
      color: var(--petrol-600);
    }

    @media (max-width: 700px) {
      .welcome-card {
        flex-direction: column;
        align-items: flex-start;
      }
      .welcome-card .btn-light {
        width: 100%;
      }
    }
  `]
})
export class CiudadanoDashboardComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);

  usuario = '';
  cargando = true;
  total = 0;
  enProceso = 0;
  cerradas = 0;
  ultimas: Incidencia[] = [];

  constructor() {
    this.usuario = this.auth.getUser() || '';
    this.cargarMisIncidencias();
  }

  private cargarMisIncidencias() {
    this.api.get<any>('/incidencias/mias?size=100').subscribe({
      next: (d) => {
        const incidencias: Incidencia[] = d?.content || [];
        this.total = incidencias.length;
        this.cerradas = incidencias.filter((i) => i.estado === 'CERRADA').length;
        this.enProceso = incidencias.filter((i) =>
          ['REGISTRADA', 'ASIGNADA', 'EN_PROCESO', 'EN_REVISION'].includes(i.estado)
        ).length;
        this.ultimas = incidencias.slice(0, 5);
        this.cargando = false;
      },
      error: () => {
        this.total = 0;
        this.enProceso = 0;
        this.cerradas = 0;
        this.ultimas = [];
        this.cargando = false;
      }
    });
  }

  getBadgeClass(estado: string): string {
    switch (estado?.toUpperCase()) {
      case 'CERRADA': return 'badge-success';
      case 'EN_REVISION': return 'badge-warning';
      case 'EN_PROCESO': return 'badge-info';
      case 'ASIGNADA': return 'badge-secondary';
      default: return 'badge-estado';
    }
  }
}
