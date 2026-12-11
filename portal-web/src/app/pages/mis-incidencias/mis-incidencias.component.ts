import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

interface Incidencia {
  id: number;
  codigoTicket: string;
  estado: string;
  prioridad: string;
  tipo: string;
  descripcion: string;
  fechaRegistro: string;
  fechaLimiteSla?: string;
  fechaCierre?: string;
  ciudadanoId: number;
}

@Component({
  selector: 'app-mis-incidencias',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Mis Incidencias</h3>
        <p class="subtitle">Incidencias reportadas por {{ usuario }}</p>
      </div>
      <div class="topbar-actions">
        <a routerLink="/ciudadano/dashboard" class="btn btn-secondary btn-sm">← Volver al panel</a>
        <a routerLink="/ciudadano/registrar-incidencia" class="btn btn-primary btn-sm">+ Reportar incidencia</a>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h4>Historial de reportes</h4>
      </div>
      <div class="card-body">
        <div *ngIf="cargando" class="text-muted" style="text-align:center; padding: 2rem;">
          Cargando incidencias...
        </div>

        <div *ngIf="!cargando && error" class="alert alert-error" style="margin-bottom:0;">
          {{ error }}
        </div>

        <div *ngIf="!cargando && !error && incidencias.length > 0">
          <div class="filtros">
            <button
              type="button"
              class="filtro"
              [class.activo]="filtro === 'TODAS'"
              (click)="filtro = 'TODAS'">
              Todas ({{ incidencias.length }})
            </button>
            <button
              type="button"
              class="filtro"
              [class.activo]="filtro === 'ABIERTAS'"
              (click)="filtro = 'ABIERTAS'">
              En atención ({{ abiertas }})
            </button>
            <button
              type="button"
              class="filtro"
              [class.activo]="filtro === 'CERRADAS'"
              (click)="filtro = 'CERRADAS'">
              Atendidas ({{ cerradas }})
            </button>
          </div>

          <table class="table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Estado</th>
                <th>Prioridad</th>
                <th>Tipo</th>
                <th>Descripción</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let inc of incidenciasFiltradas">
                <td><code>{{ inc.codigoTicket }}</code></td>
                <td><span class="badge" [class]="getBadgeClass(inc.estado)">{{ inc.estado }}</span></td>
                <td>{{ inc.prioridad }}</td>
                <td>{{ inc.tipo }}</td>
                <td class="descripcion">{{ inc.descripcion }}</td>
                <td>{{ inc.fechaRegistro | date:'short' }}</td>
              </tr>
            </tbody>
          </table>

          <div *ngIf="incidenciasFiltradas.length === 0" class="empty-state">
            <div class="empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 13h4l1.5 2.5h5L16 13h4" />
                <path d="M5.5 4.5h13l1.5 8.5v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5l2.5-8.5Z" />
              </svg>
            </div>
            <p>No tiene incidencias en este filtro.</p>
          </div>
        </div>

        <div *ngIf="!cargando && !error && incidencias.length === 0" class="empty-state">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 13h4l1.5 2.5h5L16 13h4" />
              <path d="M5.5 4.5h13l1.5 8.5v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5l2.5-8.5Z" />
            </svg>
          </div>
          <p>No has reportado ninguna incidencia aún.</p>
          <a routerLink="/ciudadano/registrar-incidencia" class="btn btn-primary btn-sm">
            Reportar mi primera incidencia
          </a>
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
    .filtros {
      display: flex;
      gap: 0.4rem;
      flex-wrap: wrap;
      margin-bottom: 1rem;
    }
    .filtro {
      background: #ffffff;
      border: 1px solid var(--border-strong);
      color: var(--text-secondary);
      padding: 0.35rem 0.7rem;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 600;
      cursor: pointer;
      transition: var(--transition);
    }
    .filtro:hover {
      border-color: var(--petrol-600);
      color: var(--text-primary);
    }
    .filtro.activo {
      background: var(--petrol-700);
      border-color: var(--petrol-700);
      color: #ffffff;
    }
    .descripcion {
      max-width: 340px;
    }
    code {
      background: #f1f6f7;
      padding: 0.1rem 0.35rem;
      border-radius: 5px;
      font-size: 0.74rem;
      color: var(--petrol-600);
      font-weight: 600;
    }
  `]
})
export class MisIncidenciasComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);

  incidencias: Incidencia[] = [];
  cargando = true;
  error = '';
  usuario = '';
  filtro: 'TODAS' | 'ABIERTAS' | 'CERRADAS' = 'TODAS';

  constructor() {
    this.usuario = this.auth.getUser() || '';
    this.cargarIncidencias();
  }

  get abiertas(): number {
    return this.incidencias.filter((i) => i.estado !== 'CERRADA').length;
  }

  get cerradas(): number {
    return this.incidencias.filter((i) => i.estado === 'CERRADA').length;
  }

  get incidenciasFiltradas(): Incidencia[] {
    if (this.filtro === 'ABIERTAS') {
      return this.incidencias.filter((i) => i.estado !== 'CERRADA');
    }
    if (this.filtro === 'CERRADAS') {
      return this.incidencias.filter((i) => i.estado === 'CERRADA');
    }
    return this.incidencias;
  }

  private cargarIncidencias() {
    this.api.get<any>('/incidencias/mias?size=100').subscribe({
      next: (d) => {
        this.incidencias = d?.content || [];
        this.cargando = false;
      },
      error: (err) => {
        this.error = err?.error?.message
          || 'No se pudieron cargar sus incidencias. Verifique que su cuenta esté vinculada al padrón de ciudadanos.';
        this.incidencias = [];
        this.cargando = false;
      }
    });
  }

  getBadgeClass(estado: string): string {
    switch (estado?.toUpperCase()) {
      case 'CERRADA': return 'badge-success';
      case 'EN_REVISION': return 'badge-warning';
      case 'EN_PROCESO':
      case 'ASIGNADA': return 'badge-secondary';
      case 'REGISTRADA': return 'badge-estado';
      default: return 'badge-estado';
    }
  }
}
