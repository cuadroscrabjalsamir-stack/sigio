import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

declare const L: any;

interface Zona { id: number; codigo: string; nombre: string; }
interface Ciudadano { id: number; numDocumento: string; nombres: string; apellidos?: string; telefono?: string; email?: string; }

@Component({
  selector: 'app-ciudadano-registrar-incidencia',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Reportar Incidencia</h3>
        <p class="subtitle">Registre un problema de agua o saneamiento en su zona</p>
      </div>
      <a routerLink="/ciudadano/dashboard" class="btn btn-secondary btn-sm">← Volver al panel</a>
    </div>

    <!-- Progreso del reporte -->
    <div class="steps">
      <div class="step" [class.done]="paso > 1" [class.current]="paso === 1">
        <span class="step-num">{{ paso > 1 ? '✓' : '1' }}</span>
        <span class="step-text">Zona y tipo</span>
      </div>
      <span class="step-line" [class.done]="paso > 2"></span>
      <div class="step" [class.done]="paso > 2" [class.current]="paso === 2">
        <span class="step-num">{{ paso > 2 ? '✓' : '2' }}</span>
        <span class="step-text">Descripción y ubicación</span>
      </div>
      <span class="step-line" [class.done]="codigoTicket"></span>
      <div class="step" [class.current]="paso === 3 && !codigoTicket" [class.done]="codigoTicket">
        <span class="step-num">{{ codigoTicket ? '✓' : '3' }}</span>
        <span class="step-text">Confirmación</span>
      </div>
    </div>

    <!-- Cargando identidad del ciudadano -->
    <div *ngIf="cargandoPerfil" class="card">
      <div class="card-body text-muted" style="text-align:center; padding:2rem;">
        Cargando sus datos de ciudadano...
      </div>
    </div>

    <!-- Cuenta sin vinculo al padron -->
    <div *ngIf="!cargandoPerfil && errorPerfil" class="card">
      <div class="card-header"><h4>No se pudo identificar su registro</h4></div>
      <div class="card-body">
        <div class="alert alert-error" style="margin-bottom:1rem;">{{ errorPerfil }}</div>
        <p class="text-muted">
          Su cuenta de acceso debe estar vinculada a un registro del padrón de ciudadanos
          para poder reportar incidencias. Comuníquese con la central de SEDAPAL o vuelva
          a registrarse con sus datos completos.
        </p>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" (click)="cargarPerfil()">Reintentar</button>
          <a routerLink="/ciudadano/dashboard" class="btn btn-secondary btn-sm">Volver al panel</a>
        </div>
      </div>
    </div>

    <!-- Identidad confirmada -->
    <div *ngIf="!cargandoPerfil && ciudadano" class="alert alert-info">
      <strong>Ciudadano:</strong> {{ ciudadano.nombres }} {{ ciudadano.apellidos }}
      <span class="text-muted"> · DNI {{ ciudadano.numDocumento }}</span>
    </div>

    <!-- Resultado exitoso -->
    <div *ngIf="codigoTicket" class="card success-card">
      <div class="card-header"><h4>Incidencia registrada exitosamente</h4></div>
      <div class="card-body" style="text-align:center;">
        <div class="success-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.6 2.6L16 9.5" />
          </svg>
        </div>
        <p>Código de ticket:</p>
        <p class="ticket">{{ codigoTicket }}</p>
        <p class="text-muted">Guarde este código para consultar el estado de su incidencia en cualquier momento.</p>
        <div class="success-actions">
          <a routerLink="/ciudadano/mis-incidencias" class="btn btn-primary">Ver mis incidencias</a>
          <button class="btn btn-secondary" (click)="reportarOtra()">Reportar otra incidencia</button>
        </div>
      </div>
    </div>

    <!-- Formulario por pasos -->
    <ng-container *ngIf="!cargandoPerfil && ciudadano && !codigoTicket">
      <div *ngIf="paso === 1" class="card">
        <div class="card-header"><h4>Paso 1 de 3 · Zona y tipo de incidencia</h4></div>
        <div class="card-body">
          <div *ngIf="error" class="alert alert-error">{{ error }}</div>

          <div class="form-group">
            <label>Zona</label>
            <select class="input" [(ngModel)]="model.zonaId" name="zonaId">
              <option *ngFor="let z of zonas" [ngValue]="z.id">{{ z.codigo }} - {{ z.nombre }}</option>
            </select>
          </div>

          <div class="form-group">
            <label>Tipo de incidencia</label>
            <select class="input" [(ngModel)]="model.tipo" name="tipo">
              <option value="Fuga de agua">Fuga de agua</option>
              <option value="Falta de agua">Falta de agua</option>
              <option value="Atenado de alcantarillado">Atenado de alcantarillado</option>
              <option value="Rotura de tubería matriz">Rotura de tubería matriz</option>
              <option value="Baja presión">Baja presión</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          <div style="display:flex;justify-content:flex-end;margin-top:1rem;">
            <button class="btn btn-primary" (click)="siguiente()">Siguiente →</button>
          </div>
        </div>
      </div>

      <div *ngIf="paso === 2" class="card">
        <div class="card-header"><h4>Paso 2 de 3 · Descripción y ubicación</h4></div>
        <div class="card-body">
          <div *ngIf="error" class="alert alert-error">{{ error }}</div>

          <div class="form-group">
            <label>Descripción del problema</label>
            <textarea
              class="input"
              [(ngModel)]="model.descripcion"
              name="descripcion"
              rows="4"
              placeholder="Ej: Fuga de agua en la vereda frente al número 123"></textarea>
          </div>

          <div class="form-group">
            <label>Ubicación en el mapa</label>
            <p class="text-muted" style="margin-bottom:0.4rem;">
              Haga clic en el mapa para seleccionar la ubicación. Las coordenadas se actualizan automáticamente.
            </p>
            <div id="mapa-incidencia-ciudadano"></div>
          </div>

          <div style="display:flex;gap:1rem;flex-wrap:wrap;">
            <div class="form-group" style="flex:1;min-width:160px;">
              <label>Latitud</label>
              <input class="input" [(ngModel)]="model.latitud" name="latitud" type="number" step="any" />
            </div>
            <div class="form-group" style="flex:1;min-width:160px;">
              <label>Longitud</label>
              <input class="input" [(ngModel)]="model.longitud" name="longitud" type="number" step="any" />
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;gap:0.5rem;margin-top:1rem;">
            <button class="btn btn-secondary" (click)="paso = 1">← Atrás</button>
            <button class="btn btn-primary" (click)="siguiente()">Siguiente →</button>
          </div>
        </div>
      </div>

      <div *ngIf="paso === 3" class="card">
        <div class="card-header"><h4>Paso 3 de 3 · Confirmar y registrar</h4></div>
        <div class="card-body">
          <div *ngIf="error" class="alert alert-error">{{ error }}</div>

          <ul class="resumen">
            <li><strong>Ciudadano:</strong> {{ ciudadano.nombres }} {{ ciudadano.apellidos }} ({{ ciudadano.numDocumento }})</li>
            <li><strong>Zona:</strong> {{ zonaSeleccionada?.codigo }} - {{ zonaSeleccionada?.nombre }}</li>
            <li><strong>Tipo:</strong> {{ model.tipo }}</li>
            <li><strong>Descripción:</strong> {{ model.descripcion }}</li>
            <li><strong>Ubicación:</strong> {{ model.latitud }}, {{ model.longitud }}</li>
          </ul>

          <div style="display:flex;justify-content:space-between;gap:0.5rem;margin-top:1rem;">
            <button class="btn btn-secondary" (click)="irAPaso2()">← Atrás</button>
            <button class="btn btn-primary" [disabled]="enviando" (click)="registrar()">
              {{ enviando ? 'Registrando...' : 'Registrar Incidencia' }}
            </button>
          </div>
        </div>
      </div>
    </ng-container>
  `,
  styles: [`
    #mapa-incidencia-ciudadano {
      height: 280px;
      width: 100%;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      margin: 0.4rem 0;
      z-index: 0;
    }
    .steps {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1.25rem;
      flex-wrap: wrap;
    }
    .step {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.72rem;
      font-weight: 600;
      color: var(--text-muted);
    }
    .step-num {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      border: 1px solid var(--border-strong);
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.62rem;
      color: var(--text-muted);
    }
    .step.current {
      color: var(--text-primary);
    }
    .step.current .step-num {
      background: var(--petrol-700);
      border-color: var(--petrol-700);
      color: #ffffff;
    }
    .step.done {
      color: var(--petrol-600);
    }
    .step.done .step-num {
      background: var(--primary-light);
      border-color: #b9d6dc;
      color: var(--petrol-700);
    }
    .step-line {
      flex: 1;
      min-width: 20px;
      height: 1px;
      background: var(--border-strong);
    }
    .step-line.done {
      background: #b9d6dc;
    }
    .subtitle {
      margin: 0.25rem 0 0 0;
      color: var(--text-secondary);
      font-size: 0.9rem;
    }
    .resumen {
      margin: 0;
      padding-left: 1.1rem;
      color: var(--text-secondary);
      line-height: 1.8;
    }
    .success-card {
      max-width: 640px;
      margin: 0 auto;
    }
    .success-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: var(--success-light);
      color: var(--success);
      margin-bottom: 0.6rem;
    }
    .success-icon svg {
      width: 26px;
      height: 26px;
      stroke-width: 1.8;
    }
    .ticket {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--primary);
      letter-spacing: 0.03em;
      margin: 0.25rem 0 0.75rem 0;
    }
    .success-actions {
      display: flex;
      justify-content: center;
      gap: 0.75rem;
      flex-wrap: wrap;
      margin-top: 1rem;
    }
  `]
})
export class CiudadanoRegistrarIncidenciaComponent {
  private api = inject(ApiService);

  zonas: Zona[] = [];
  ciudadano: Ciudadano | null = null;
  zonaSeleccionada: Zona | null = null;
  cargandoPerfil = true;
  errorPerfil = '';
  paso = 1;
  enviando = false;
  model: any = { zonaId: null, tipo: 'Fuga de agua', descripcion: '', latitud: -12.0464, longitud: -77.0428 };
  codigoTicket = '';
  error = '';

  private map: any = null;
  private marker: any = null;

  constructor() {
    this.cargarZonas();
    this.cargarPerfil();
  }

  private cargarZonas() {
    this.api.get<Zona[]>('/zonas').subscribe({
      next: (d) => {
        this.zonas = d || [];
        if (this.model.zonaId == null && this.zonas.length > 0) {
          this.model.zonaId = this.zonas[0].id;
        }
      },
      error: () => this.zonas = []
    });
  }

  cargarPerfil() {
    this.cargandoPerfil = true;
    this.errorPerfil = '';
    this.api.get<Ciudadano>('/ciudadanos/me').subscribe({
      next: (c) => {
        this.ciudadano = c;
        this.cargandoPerfil = false;
      },
      error: (err) => {
        this.ciudadano = null;
        this.errorPerfil = err?.error?.message
          || 'No se encontró un registro de ciudadano asociado a su cuenta.';
        this.cargandoPerfil = false;
      }
    });
  }

  irAPaso2() {
    this.paso = 2;
    setTimeout(() => this.initMap(), 100);
  }

  private initMap() {
    if (typeof L === 'undefined') return;
    if (this.map) { this.map.remove(); this.map = null; this.marker = null; }
    if (!document.getElementById('mapa-incidencia-ciudadano')) return;

    this.map = L.map('mapa-incidencia-ciudadano', {
      center: [this.model.latitud, this.model.longitud],
      zoom: 16
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    this.marker = L.marker([this.model.latitud, this.model.longitud], { draggable: true }).addTo(this.map);

    this.map.on('click', (e: any) => {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      this.marker.setLatLng([lat, lng]);
      this.map.panTo([lat, lng]);
      this.model.latitud = parseFloat(lat.toFixed(6));
      this.model.longitud = parseFloat(lng.toFixed(6));
    });

    this.marker.on('dragend', (e: any) => {
      const pos = e.target.getLatLng();
      this.model.latitud = parseFloat(pos.lat.toFixed(6));
      this.model.longitud = parseFloat(pos.lng.toFixed(6));
    });
  }

  ngOnDestroy() {
    if (this.map) { this.map.remove(); this.map = null; }
  }

  siguiente() {
    this.error = '';
    if (this.paso === 1) {
      if (this.model.zonaId == null) { this.error = 'Seleccione una zona'; return; }
      this.zonaSeleccionada = this.zonas.find(z => z.id === Number(this.model.zonaId)) || null;
      this.irAPaso2();
    } else if (this.paso === 2) {
      if (!this.model.descripcion?.trim()) { this.error = 'La descripción es obligatoria'; return; }
      this.paso = 3;
    }
  }

  registrar() {
    if (!this.ciudadano) { this.error = 'No se pudo identificar al ciudadano'; return; }
    if (!this.model.tipo || !this.model.descripcion?.trim()) {
      this.error = 'El tipo y la descripción son obligatorios';
      return;
    }

    this.enviando = true;
    this.api.post('/incidencias', {
      ciudadanoId: this.ciudadano.id,
      zonaId: Number(this.model.zonaId),
      tipo: this.model.tipo,
      descripcion: this.model.descripcion,
      latitud: this.model.latitud,
      longitud: this.model.longitud
    }).subscribe({
      next: (d: any) => {
        this.codigoTicket = d.codigoTicket;
        this.error = '';
        this.enviando = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Error al registrar la incidencia';
        this.enviando = false;
      }
    });
  }

  reportarOtra() {
    this.codigoTicket = '';
    this.paso = 1;
    this.error = '';
    this.model = {
      zonaId: this.zonas.length > 0 ? this.zonas[0].id : null,
      tipo: 'Fuga de agua',
      descripcion: '',
      latitud: -12.0464,
      longitud: -77.0428
    };
  }
}
