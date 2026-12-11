import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API = '/api/v1';

export interface IndicadorDTO {
  metrica: string;
  valor: number;
  unidad: string;
}

export interface ZonaDTO {
  id?: number;
  codigo: string;
  nombre: string;
  sector?: string;
  distrito?: string;
  latitud?: number;
  longitud?: number;
  esCritica?: boolean;
  activo?: boolean;
}

export interface CuadrillaDTO {
  id?: number;
  codigo: string;
  nombre: string;
  turno: string;
  zonaId?: number;
  especialidad?: string;
  capacidadMaxima?: number;
  activo?: boolean;
}

export interface TecnicoDTO {
  id?: number;
  documento: string;
  nombres: string;
  apellidos?: string;
  especialidad?: string;
  telefono?: string;
  cuadrillaId?: number;
  activo?: boolean;
}

export interface MaterialDTO {
  id?: number;
  codigo: string;
  nombre: string;
  unidadMedida: string;
  stockActual?: number;
  stockMinimo?: number;
  costoUnitario?: number;
  activo?: boolean;
}

export interface UsuarioDTO {
  id?: number;
  username: string;
  email: string;
  password?: string;
  nombres?: string;
  apellidos?: string;
  telefono?: string;
  activo?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  get<T>(path: string): Observable<T> {
    return this.http.get<T>(`${API}${path}`);
  }

  getBlob(path: string): Observable<Blob> {
    return this.http.get(`${API}${path}`, { responseType: 'blob' });
  }

  post<T>(path: string, body: any): Observable<T> {
    return this.http.post<T>(`${API}${path}`, body);
  }

  patch<T>(path: string, body: any): Observable<T> {
    return this.http.patch<T>(`${API}${path}`, body);
  }

  put<T>(path: string, body: any): Observable<T> {
    return this.http.put<T>(`${API}${path}`, body);
  }

  delete(path: string): Observable<any> {
    return this.http.delete(`${API}${path}`);
  }
}
