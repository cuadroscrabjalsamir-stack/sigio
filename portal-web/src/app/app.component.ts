import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterOutlet, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell" [class.auth-shell]="modoLogin">
      <!-- Sidebar institucional -->
      <nav class="sidebar" *ngIf="modoInstitucional">
        <div class="sidebar-brand">
          <span class="brand-mark">S</span>
          <span class="brand-text">
            <span class="brand-name">SIGIO</span>
            <span class="brand-sub">SEDAPAL · Gestión operativa</span>
          </span>
        </div>

        <nav class="sidebar-menu">
          <div class="menu-group">
            <span class="menu-label">Panel</span>
            <a routerLink="/dashboard" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
              Panel operativo
            </a>
          </div>

          <div class="menu-group">
            <span class="menu-label">Operación</span>
            <a routerLink="/incidencias" routerLinkActive="router-link-active" [routerLinkActiveOptions]="{ exact: true }">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M12 8v8M8 12h8" />
              </svg>
              Registrar incidencia
            </a>
            <a routerLink="/ver-incidencias" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 6h13M8 12h13M8 18h13" /><circle cx="3.5" cy="6" r="1" /><circle cx="3.5" cy="12" r="1" /><circle cx="3.5" cy="18" r="1" />
              </svg>
              Incidencias
            </a>
            <a routerLink="/incidencias/consulta" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" />
              </svg>
              Consultar estado
            </a>
            <a routerLink="/asignacion" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 7h11v10H3z" /><path d="M14 10h4l3 3v4h-7" /><circle cx="7" cy="18.5" r="1.6" /><circle cx="17.5" cy="18.5" r="1.6" />
              </svg>
              Asignación
            </a>
            <a routerLink="/ordenes" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h4" />
              </svg>
              Órdenes de trabajo
            </a>
            <a routerLink="/cierres" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.5 2.5 4.5-5" />
              </svg>
              Aprobar cierres
            </a>
          </div>

          <div class="menu-group">
            <span class="menu-label">Gestión</span>
            <a routerLink="/reportes" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
              </svg>
              Reportes e indicadores
            </a>
            <a routerLink="/notificaciones" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7" /><path d="M10.3 20a2 2 0 0 0 3.4 0" />
              </svg>
              Notificaciones
            </a>
          </div>

          <div class="menu-group">
            <span class="menu-label">Administración</span>
            <a routerLink="/admin/zonas" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" />
              </svg>
              Zonas
            </a>
            <a routerLink="/admin/cuadrillas" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9" cy="8" r="3.2" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
                <path d="M16 5.2a3 3 0 0 1 0 5.6M17.5 14.2A5.8 5.8 0 0 1 21.5 20" />
              </svg>
              Cuadrillas
            </a>
            <a routerLink="/admin/tecnicos" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="7" r="3.2" /><path d="M5 20a7 7 0 0 1 14 0" />
              </svg>
              Técnicos
            </a>
            <a routerLink="/admin/materiales" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
              </svg>
              Materiales
            </a>
            <a routerLink="/admin/usuarios" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="8" r="3.5" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /><path d="M18 4.5 19 7l2.5 1-2.5 1-1 2.5-1-2.5L14.5 8l2.5-1Z" />
              </svg>
              Usuarios
            </a>
            <a routerLink="/admin/ciudadanos" routerLinkActive="router-link-active">
              <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="8" cy="8" r="3" /><path d="M2.5 19a5.5 5.5 0 0 1 11 0" /><circle cx="17" cy="9" r="2.4" /><path d="M14.5 19a4.5 4.5 0 0 1 7 0" />
              </svg>
              Padrón de ciudadanos
            </a>
          </div>
        </nav>

        <div class="sidebar-footer">
          <div class="session-box">
            <span class="session-avatar">{{ iniciales }}</span>
            <span class="session-meta">
              <span class="session-name">{{ usuario }}</span>
              <span class="session-role">{{ rol }}</span>
            </span>
          </div>
          <div class="logout-link" (click)="logout($event)">Cerrar sesión</div>
          <div class="sidebar-version">Sede Central · Jesús María<br />Sistema Integral de Incidencias · v1.0</div>
        </div>
      </nav>

      <div class="main">
        <!-- Barra superior del portal ciudadano -->
        <header class="citizen-topbar" *ngIf="modoCiudadano">
          <div class="citizen-brand">
            <span class="brand-mark">S</span>
            <span class="citizen-brand-text">
              <span class="citizen-brand-name">SIGIO</span>
              <span class="citizen-brand-sub">Portal ciudadano</span>
            </span>
          </div>
          <nav class="citizen-nav">
            <a routerLink="/ciudadano/dashboard" routerLinkActive="citizen-link-active">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z" />
              </svg>
              Inicio
            </a>
            <a routerLink="/ciudadano/mis-incidencias" routerLinkActive="citizen-link-active">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h4" />
              </svg>
              Mis incidencias
            </a>
            <a routerLink="/ciudadano/registrar-incidencia" routerLinkActive="citizen-link-active">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M12 8v8M8 12h8" />
              </svg>
              Reportar
            </a>
            <a routerLink="/ciudadano/consultar-estado" routerLinkActive="citizen-link-active">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" />
              </svg>
              Consultar estado
            </a>
          </nav>
          <div class="citizen-user">
            <span class="avatar">{{ iniciales }}</span>
            <span class="user-meta">
              <span class="user-name">{{ usuario }}</span>
              <span class="user-role">Ciudadano</span>
            </span>
            <button class="citizen-logout" (click)="logoutCiudadano()">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
              Salir
            </button>
          </div>
        </header>

        <!-- Barra superior institucional -->
        <header class="topbar" *ngIf="modoInstitucional">
          <div class="breadcrumb">
            <span>SIGIO</span>
            <span class="crumb-sep">/</span>
            <strong>{{ seccion }}</strong>
          </div>
          <span class="topbar-spacer"></span>
          <form class="search" (ngSubmit)="buscar()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" />
            </svg>
            <input [(ngModel)]="busqueda" name="busqueda" placeholder="Buscar incidencia, ticket o cuadrilla" />
          </form>
          <div class="user-chip">
            <span class="avatar">{{ iniciales }}</span>
            <span class="user-meta">
              <span class="user-name">{{ usuario }}</span>
              <span class="user-role">{{ rol }}</span>
            </span>
          </div>
          <button class="icon-btn" title="Cerrar sesión" (click)="logout($event)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
          </button>
        </header>

        <!-- Contenido principal -->
        <div class="content" [class.auth-content]="modoLogin">
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-content {
      padding: 0;
    }
    .sidebar-menu {
      display: flex;
      flex-direction: column;
    }
  `]
})
export class AppComponent {
  usuario = '';
  rol = '';
  iniciales = '';
  seccion = 'Panel operativo';
  busqueda = '';
  modoLogin = false;
  modoCiudadano = false;
  modoInstitucional = false;

  private readonly secciones: { [ruta: string]: string } = {
    '/dashboard': 'Panel operativo',
    '/incidencias/consulta': 'Consultar estado',
    '/incidencias': 'Registrar incidencia',
    '/ver-incidencias': 'Incidencias',
    '/asignacion': 'Asignación de cuadrillas',
    '/ordenes': 'Órdenes de trabajo',
    '/cierres': 'Aprobación de cierres',
    '/reportes': 'Reportes e indicadores',
    '/notificaciones': 'Notificaciones',
    '/admin/zonas': 'Zonas',
    '/admin/cuadrillas': 'Cuadrillas',
    '/admin/tecnicos': 'Técnicos',
    '/admin/materiales': 'Materiales',
    '/admin/usuarios': 'Usuarios',
    '/admin/ciudadanos': 'Padrón de ciudadanos'
  };

  constructor(private auth: AuthService, private router: Router) {
    this.refrescarSesion();
    this.router.events
      .pipe(filter((evento) => evento instanceof NavigationEnd))
      .subscribe(() => this.refrescarSesion());
  }

  private refrescarSesion() {
    const [url, query] = this.router.url.split('?');
    const esLoginCiudadano = url.startsWith('/ciudadano/login') || url.startsWith('/ciudadano/registro');

    this.modoLogin = url.startsWith('/login') || esLoginCiudadano;
    this.modoCiudadano = url.startsWith('/ciudadano') && !esLoginCiudadano;
    this.modoInstitucional = !this.modoLogin && !this.modoCiudadano;

    this.usuario = this.auth.getUser() || '';
    this.rol = this.auth.getRol() || '';
    this.iniciales = this.calcularIniciales(this.usuario);
    this.seccion = this.buscarSeccion(url);

    if (url === '/ver-incidencias') {
      this.busqueda = new URLSearchParams(query || '').get('q') || '';
    }
  }

  private buscarSeccion(url: string): string {
    const exacta = this.secciones[url];
    if (exacta) {
      return exacta;
    }
    const coincidencias = Object.keys(this.secciones)
      .filter((ruta) => url.startsWith(ruta + '/'))
      .sort((a, b) => b.length - a.length);
    if (coincidencias.length > 0) {
      return this.secciones[coincidencias[0]];
    }
    return 'Panel operativo';
  }

  private calcularIniciales(nombre: string): string {
    const partes = (nombre || '').trim().split(/[\s._-]+/).filter(Boolean);
    if (partes.length === 0) {
      return 'US';
    }
    if (partes.length === 1) {
      return partes[0].slice(0, 2).toUpperCase();
    }
    return (partes[0][0] + partes[1][0]).toUpperCase();
  }

  buscar() {
    const termino = this.busqueda.trim();
    if (!termino) {
      return;
    }
    this.router.navigate(['/ver-incidencias'], { queryParams: { q: termino } });
  }

  logout(evento: Event) {
    evento.preventDefault();
    this.auth.logout('/login');
  }

  logoutCiudadano() {
    this.auth.logout('/ciudadano/login');
  }
}
