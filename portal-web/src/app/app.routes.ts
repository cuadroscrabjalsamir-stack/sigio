import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { CiudadanoLoginComponent } from './pages/ciudadano-login/ciudadano-login.component';
import { CiudadanoRegistroComponent } from './pages/ciudadano-registro/ciudadano-registro.component';
import { CiudadanoDashboardComponent } from './pages/ciudadano-dashboard/ciudadano-dashboard.component';
import { CiudadanoRegistrarIncidenciaComponent } from './pages/ciudadano-registrar-incidencia/ciudadano-registrar-incidencia.component';
import { CiudadanoConsultarEstadoComponent } from './pages/ciudadano-consultar-estado/ciudadano-consultar-estado.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { RegistrarIncidenciaComponent } from './pages/registrar-incidencia/registrar-incidencia.component';
import { VerIncidenciasComponent } from './pages/ver-incidencias/ver-incidencias.component';
import { MisIncidenciasComponent } from './pages/mis-incidencias/mis-incidencias.component';
import { ConsultarEstadoComponent } from './pages/consultar-estado/consultar-estado.component';
import { AsignarCuadrillaComponent } from './pages/asignar-cuadrilla/asignar-cuadrilla.component';
import { OrdenesComponent } from './pages/ordenes/ordenes.component';
import { CierresComponent } from './pages/cierres/cierres.component';
import { ReportesComponent } from './pages/reportes/reportes.component';
import { AdminZonasComponent } from './pages/admin-zonas/admin-zonas.component';
import { AdminCuadrillasComponent } from './pages/admin-cuadrillas/admin-cuadrillas.component';
import { AdminTecnicosComponent } from './pages/admin-tecnicos/admin-tecnicos.component';
import { AdminMaterialesComponent } from './pages/admin-materiales/admin-materiales.component';
import { AdminUsuariosComponent } from './pages/admin-usuarios/admin-usuarios.component';
import { AdminCiudadanosComponent } from './pages/admin-ciudadanos/admin-ciudadanos.component';
import { NotificacionesComponent } from './pages/notificaciones/notificaciones.component';
import { authGuard, ciudadanoGuard } from './auth.guard';

export const routes: Routes = [
  // Portal ciudadano - acceso publico
  { path: 'ciudadano/login', component: CiudadanoLoginComponent },
  { path: 'ciudadano/registro', component: CiudadanoRegistroComponent },

  // Portal ciudadano - rutas protegidas (solo CIUDADANO)
  { path: 'ciudadano/dashboard', component: CiudadanoDashboardComponent, canActivate: [ciudadanoGuard] },
  { path: 'ciudadano/mis-incidencias', component: MisIncidenciasComponent, canActivate: [ciudadanoGuard] },
  { path: 'ciudadano/registrar-incidencia', component: CiudadanoRegistrarIncidenciaComponent, canActivate: [ciudadanoGuard] },
  { path: 'ciudadano/consultar-estado', component: CiudadanoConsultarEstadoComponent, canActivate: [ciudadanoGuard] },

  // Ruta institucional - login (sin authGuard)
  { path: 'login', component: LoginComponent },

  // Rutas protegidas (requieren autenticacion institucional)
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'incidencias', component: RegistrarIncidenciaComponent, canActivate: [authGuard] },
  { path: 'ver-incidencias', component: VerIncidenciasComponent, canActivate: [authGuard] },
  { path: 'incidencias/consulta', component: ConsultarEstadoComponent, canActivate: [authGuard] },
  { path: 'asignacion', component: AsignarCuadrillaComponent, canActivate: [authGuard] },
  { path: 'ordenes', component: OrdenesComponent, canActivate: [authGuard] },
  { path: 'cierres', component: CierresComponent, canActivate: [authGuard] },
  { path: 'reportes', component: ReportesComponent, canActivate: [authGuard] },
  { path: 'admin/zonas', component: AdminZonasComponent, canActivate: [authGuard] },
  { path: 'admin/cuadrillas', component: AdminCuadrillasComponent, canActivate: [authGuard] },
  { path: 'admin/tecnicos', component: AdminTecnicosComponent, canActivate: [authGuard] },
  { path: 'admin/materiales', component: AdminMaterialesComponent, canActivate: [authGuard] },
  { path: 'admin/usuarios', component: AdminUsuariosComponent, canActivate: [authGuard] },
  { path: 'admin/ciudadanos', component: AdminCiudadanosComponent, canActivate: [authGuard] },
  { path: 'notificaciones', component: NotificacionesComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '/dashboard' }
];
