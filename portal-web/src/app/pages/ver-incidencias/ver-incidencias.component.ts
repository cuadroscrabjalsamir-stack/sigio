import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

interface Incidencia {
  id: number;
  codigoTicket: string;
  estado: string;
  prioridad: string;
  tipo: string;
  descripcion: string;
  fechaRegistro: string;
}

@Component({
  selector: 'app-ver-incidencias',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Incidencias</h3>
        <p class="subtitle">
          {{ filtradas.length }} incidencia{{ filtradas.length === 1 ? '' : 's' }}
          <span *ngIf="busqueda"> · filtro: "{{ busqueda }}"</span>
        </p>
      </div>
      <div class="topbar-actions">
        <a *ngIf="busqueda" routerLink="/ver-incidencias" class="btn btn-secondary btn-sm">Limpiar filtro</a>
        <a routerLink="/incidencias" class="btn btn-primary btn-sm">Registrar incidencia</a>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h4>Todas las incidencias reportadas</h4>
      </div>
      <div class="card-body" style="padding:0;">
        <table class="table">
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Tipo</th>
              <th>Prioridad</th>
              <th>Estado</th>
              <th>Descripción</th>
              <th>Registro</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let inc of filtradas">
              <td><code>{{ inc.codigoTicket }}</code></td>
              <td>{{ inc.tipo }}</td>
              <td><span class="badge" [class]="badgePrioridad(inc.prioridad)">{{ inc.prioridad }}</span></td>
              <td><span class="badge" [class]="badgeEstado(inc.estado)">{{ inc.estado }}</span></td>
              <td class="descripcion">{{ inc.descripcion }}</td>
              <td class="text-muted">{{ inc.fechaRegistro | date:'dd/MM/yy HH:mm' }}</td>
            </tr>
            <tr *ngIf="filtradas.length === 0">
              <td colspan="6" class="empty-cell">
                {{ busqueda ? 'No se encontraron incidencias para la búsqueda.' : 'No hay incidencias reportadas.' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .descripcion {
      max-width: 360px;
    }
    .empty-cell {
      text-align: center;
      color: var(--text-muted);
      padding: 1.75rem 1rem;
    }
  `]
})
export class VerIncidenciasComponent {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  incidencias: Incidencia[] = [];
  busqueda = '';

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      this.busqueda = (params.get('q') || '').trim();
    });

    this.api.get<any>('/incidencias?size=100').subscribe({
      next: (d) => this.incidencias = d?.content || [],
      error: () => this.incidencias = []
    });
  }

  get filtradas(): Incidencia[] {
    if (!this.busqueda) {
      return this.incidencias;
    }
    const termino = this.busqueda.toLowerCase();
    return this.incidencias.filter((inc) =>
      (inc.codigoTicket || '').toLowerCase().includes(termino) ||
      (inc.tipo || '').toLowerCase().includes(termino) ||
      (inc.descripcion || '').toLowerCase().includes(termino) ||
      (inc.estado || '').toLowerCase().includes(termino)
    );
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
