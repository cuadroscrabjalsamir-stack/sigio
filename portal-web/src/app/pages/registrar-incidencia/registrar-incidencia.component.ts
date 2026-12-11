import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

interface Zona { id: number; codigo: string; nombre: string; }
interface Ciudadano { id: number; numDocumento: string; nombres: string; apellidos?: string; telefono?: string; }

declare const L: any;

@Component({
  selector: 'app-registrar-incidencia',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="topbar-section">
      <div>
        <h3>Registrar incidencia</h3>
        <p class="subtitle">Registro multicanal con priorización automática por SLA</p>
      </div>
      <span class="badge badge-estado">CU-01</span>
    </div>

    <div class="layout-split wide-form">
      <div>
        <div class="card">
          <div class="card-header">
            <h4>Ciudadano reportante</h4>
          </div>
          <div class="card-body">
            <div class="form-group">
              <label>Número de documento</label>
              <div class="search-row">
                <input class="input" [(ngModel)]="documento" placeholder="Ej: 70000001" (keyup.enter)="buscarCiudadano()" />
                <button class="btn btn-secondary" (click)="buscarCiudadano()">Buscar</button>
              </div>
            </div>

            <div *ngIf="ciudadanoEncontrado" class="alert alert-success">
              Ciudadano: {{ ciudadanoEncontrado.nombres }} {{ ciudadanoEncontrado.apellidos }} (ID {{ ciudadanoEncontrado.id }})
            </div>

            <div *ngIf="!ciudadanoEncontrado" class="new-citizen">
              <div class="text-muted" style="margin-bottom:0.6rem;">
                Si el ciudadano no existe en el padrón, regístrelo con sus datos:
              </div>
              <div class="form-row">
                <div class="form-group"><label>Nombres</label><input class="input" [(ngModel)]="nuevoCiudadano.nombres" /></div>
                <div class="form-group"><label>Apellidos</label><input class="input" [(ngModel)]="nuevoCiudadano.apellidos" /></div>
              </div>
              <div class="form-group"><label>Teléfono</label><input class="input" [(ngModel)]="nuevoCiudadano.telefono" /></div>
              <button class="btn btn-secondary" (click)="registrarCiudadano()">Registrar ciudadano en el padrón</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h4>Datos de la incidencia</h4>
          </div>
          <div class="card-body">
            <div *ngIf="mensaje" class="alert alert-success">{{ mensaje }}</div>
            <div *ngIf="error" class="alert alert-error">{{ error }}</div>

            <div class="form-row">
              <div class="form-group">
                <label>Zona</label>
                <select class="input" [(ngModel)]="model.zonaId">
                  <option *ngFor="let z of zonas" [ngValue]="z.id">{{ z.codigo }} - {{ z.nombre }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Tipo de incidencia</label>
                <select class="input" [(ngModel)]="model.tipo">
                  <option value="Fuga de agua">Fuga de agua</option>
                  <option value="Falta de agua">Falta de agua</option>
                  <option value="Atenado de alcantarillado">Atenado de alcantarillado</option>
                  <option value="Rotura de tubería matriz">Rotura de tubería matriz</option>
                  <option value="Baja presión">Baja presión</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Descripción del problema</label>
              <textarea class="input" [(ngModel)]="model.descripcion" rows="3"
                        placeholder="Describa la incidencia, referencias de ubicación y cualquier detalle relevante"></textarea>
            </div>

            <div class="form-group">
              <label>Ubicación en el mapa</label>
              <p class="text-muted" style="margin-bottom:0.4rem;">
                Haga clic en el mapa para seleccionar la ubicación. Las coordenadas se actualizan automáticamente.
              </p>
              <div id="mapa-incidencia"></div>
              <div class="form-row" style="margin-top:0.5rem;">
                <div class="form-group">
                  <label>Latitud</label>
                  <input class="input" [(ngModel)]="model.latitud" type="number" step="any" />
                </div>
                <div class="form-group">
                  <label>Longitud</label>
                  <input class="input" [(ngModel)]="model.longitud" type="number" step="any" />
                </div>
              </div>
            </div>

            <button class="btn btn-primary" (click)="registrar()">Registrar incidencia</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h4>Resumen del registro</h4>
        </div>
        <div class="card-body">
          <dl class="summary">
            <div>
              <dt>Ciudadano</dt>
              <dd>{{ ciudadanoEncontrado ? (ciudadanoEncontrado.nombres + ' ' + (ciudadanoEncontrado.apellidos || '')) : 'Sin identificar' }}</dd>
            </div>
            <div>
              <dt>Documento</dt>
              <dd>{{ ciudadanoEncontrado?.numDocumento || '—' }}</dd>
            </div>
            <div>
              <dt>Zona</dt>
              <dd>{{ zonaSeleccionada?.nombre || 'Sin seleccionar' }}</dd>
            </div>
            <div>
              <dt>Tipo</dt>
              <dd>{{ model.tipo }}</dd>
            </div>
            <div>
              <dt>Coordenadas</dt>
              <dd>{{ model.latitud }}, {{ model.longitud }}</dd>
            </div>
          </dl>

          <div class="note">
            La prioridad y el plazo límite se calculan automáticamente según el tipo de
            incidencia y la criticidad de la zona. El ticket se genera al registrar.
          </div>

          <div *ngIf="ticket" class="ticket-box">
            <span>Código generado</span>
            <strong>{{ ticket }}</strong>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    #mapa-incidencia {
      height: 280px;
      width: 100%;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      margin: 0.4rem 0;
      z-index: 0;
    }
    .search-row {
      display: flex;
      gap: 0.5rem;
    }
    .new-citizen {
      margin-top: 0.75rem;
      padding: 0.85rem;
      border: 1px dashed var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--bg-subtle);
    }
    .summary {
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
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
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-primary);
      word-break: break-word;
    }
    .note {
      margin-top: 1rem;
      padding-top: 0.85rem;
      border-top: 1px solid var(--border);
      font-size: 0.7rem;
      line-height: 1.55;
      color: var(--text-muted);
    }
    .ticket-box {
      margin-top: 1rem;
      padding: 0.75rem;
      border-radius: var(--radius-sm);
      background: var(--accent-soft);
      border: 1px solid #bfe9ef;
    }
    .ticket-box span {
      display: block;
      font-size: 0.6rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--petrol-500);
    }
    .ticket-box strong {
      display: block;
      margin-top: 0.15rem;
      font-size: 0.8rem;
      color: var(--petrol-700);
    }
  `]
})
export class RegistrarIncidenciaComponent {
  private api = inject(ApiService);

  zonas: Zona[] = [];
  ciudadanoEncontrado: Ciudadano | null = null;
  documento = '';
  nuevoCiudadano: any = { nombres: '', apellidos: '', telefono: '' };
  model: any = { zonaId: 1, tipo: 'Fuga de agua', descripcion: '', latitud: -12.0464, longitud: -77.0428 };
  mensaje = '';
  error = '';
  ticket = '';

  private map: any = null;
  private marker: any = null;
  private mapInitialized = false;

  constructor() {
    this.api.get<Zona[]>('/zonas').subscribe({
      next: (d) => {
        this.zonas = d || [];
        if (this.zonas.length > 0) {
          this.model.zonaId = this.zonas[0].id;
        }
      },
      error: () => this.zonas = []
    });
  }

  get zonaSeleccionada(): Zona | undefined {
    return this.zonas.find((z) => z.id === Number(this.model.zonaId));
  }

  ngAfterViewInit() {
    setTimeout(() => this.initMap(), 100);
  }

  private initMap() {
    if (this.mapInitialized || typeof L === 'undefined') return;
    this.mapInitialized = true;

    this.map = L.map('mapa-incidencia', {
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

  buscarCiudadano() {
    if (!this.documento.trim()) { this.error = 'Ingrese el número de documento'; return; }
    this.api.get<Ciudadano>(`/ciudadanos/documento/${this.documento.trim()}`).subscribe({
      next: (c) => { this.ciudadanoEncontrado = c; this.error = ''; if (c.nombres) this.nuevoCiudadano.nombres = c.nombres; },
      error: (err) => {
        this.ciudadanoEncontrado = null;
        this.error = err?.status === 404 ? 'Ciudadano no encontrado. Complete los datos y regístrelo en el padrón.' : (err?.error?.message || 'Error al buscar el ciudadano');
      }
    });
  }

  registrarCiudadano() {
    if (!this.documento.trim() || !this.nuevoCiudadano.nombres?.trim()) { this.error = 'El documento y los nombres son obligatorios'; return; }
    this.api.post<Ciudadano>('/ciudadanos', {
      numDocumento: this.documento.trim(), nombres: this.nuevoCiudadano.nombres,
      apellidos: this.nuevoCiudadano.apellidos, telefono: this.nuevoCiudadano.telefono
    }).subscribe({
      next: (c) => { this.ciudadanoEncontrado = c; this.error = ''; this.mensaje = 'Ciudadano registrado en el padrón'; },
      error: (err) => { this.error = err?.error?.message || 'Error al registrar el ciudadano'; }
    });
  }

  registrar() {
    if (!this.ciudadanoEncontrado) { this.error = 'Busque o registre al ciudadano antes de crear la incidencia'; return; }
    if (!this.model.tipo || !this.model.descripcion?.trim()) { this.error = 'El tipo y la descripción son obligatorios'; return; }
    this.api.post('/incidencias', {
      ciudadanoId: this.ciudadanoEncontrado.id,
      zonaId: Number(this.model.zonaId),
      tipo: this.model.tipo,
      descripcion: this.model.descripcion,
      latitud: this.model.latitud,
      longitud: this.model.longitud
    }).subscribe({
      next: (d: any) => { this.ticket = d.codigoTicket; this.mensaje = 'Incidencia registrada correctamente'; this.error = ''; },
      error: (err) => { this.error = err?.error?.message || 'Error al registrar la incidencia'; }
    });
  }
}
