import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-notificaciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Notificaciones</h3>
        <p class="subtitle">Cola de envíos y pruebas de canales de comunicación</p>
      </div>
    </div>

    <div class="layout-split">
    <div class="card">
      <div class="card-header">
        <h4>Notificaciones pendientes y fallidas</h4>
      </div>
      <div class="card-body" style="padding:0;">
        <table class="table" *ngIf="pendientes.length">
          <thead>
            <tr><th>Evento</th><th>Canal</th><th>Mensaje</th><th>Estado</th><th>Acción</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let n of pendientes">
              <td>{{ n.evento }}</td><td>{{ n.canal }}</td><td>{{ n.mensaje }}</td>
              <td><span class="badge badge-estado">{{ n.estado }}</span></td>
              <td><button class="btn btn-primary btn-sm" (click)="reintentar(n.id)">Reintentar</button></td>
            </tr>
          </tbody>
        </table>
        <div *ngIf="!pendientes.length" class="empty-state" style="padding:1rem;">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7" /><path d="M10.3 20a2 2 0 0 0 3.4 0" />
            </svg>
          </div>
          <p>No hay notificaciones pendientes.</p>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h4>Prueba de notificación</h4>
      </div>
      <div class="card-body">
        <div class="form-group">
          <label>Contacto</label>
          <input class="input" [(ngModel)]="prueba.contacto" />
        </div>
        <div class="form-group">
          <label>Canal</label>
          <select class="input" [(ngModel)]="prueba.canal">
            <option value="APP">APP</option><option value="EMAIL">EMAIL</option><option value="SMS">SMS</option>
          </select>
        </div>
        <button class="btn btn-primary" style="margin-top:1rem;" (click)="enviarPrueba()">Enviar prueba</button>

        <div *ngIf="mensaje" class="alert alert-success" style="margin-top:1rem">{{ mensaje }}</div>
        <div *ngIf="error" class="alert alert-error" style="margin-top:1rem">{{ error }}</div>
      </div>
    </div>
    </div>
  `
})
export class NotificacionesComponent {
  private api = inject(ApiService);
  pendientes: any[] = [];
  prueba: any = { contacto: '', canal: 'APP' };
  mensaje = '';
  error = '';

  constructor() {
    this.api.get<any[]>('/notificaciones/pendientes').subscribe({
      next: (d) => this.pendientes = d || [],
      error: () => this.pendientes = []
    });
  }

  reintentar(id: number) {
    this.api.post(`/notificaciones/${id}/reintentar`, {}).subscribe({
      next: () => { this.mensaje = 'Reintentado'; this.error = ''; this.pendientes = this.pendientes.filter(n => n.id !== id); },
      error: () => { this.error = 'Error al reintentar'; }
    });
  }

  enviarPrueba() {
    this.api.post('/notificaciones/test', {
      contacto: this.prueba.contacto, canal: this.prueba.canal,
      evento: 'PRUEBA', mensaje: 'Notificación de prueba SIGIO'
    }).subscribe({
      next: () => { this.mensaje = 'Prueba enviada'; this.error = ''; },
      error: () => { this.error = 'Error al enviar prueba'; }
    });
  }
}
