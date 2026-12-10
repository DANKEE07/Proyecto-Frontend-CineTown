import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Asientos, CrearSesion, Ocupacion, Sala, Sesion } from '../models/sesion';

@Injectable({
  providedIn: 'root',
})
export class SesionService {
  private http = inject(HttpClient);
  private url = environment.apiUrl;




  // GET /sesiones con filtros opcionales
  listar(fecha: string, peliculaId?: number): Observable<Sesion[]> {
    let params = new HttpParams();
    if (fecha) params = params.set("fecha", fecha);
    if (peliculaId) params = params.set("peliculaId", peliculaId);
    return this.http.get<Sesion[]>(`${this.url}/sesiones`, { params });
  }




  // POST /sesiones (solo ADMIN)
  crear(datos: CrearSesion): Observable<Sesion> {
    return this.http.post<Sesion>(`${this.url}/sesiones`, datos);
  }




  // GET /sesiones/{id}/asientos (público) capacidad y asientos ocupados
  asientos(idSesion: number): Observable<Asientos> {
    return this.http.get<Asientos>(`${this.url}/sesiones/${idSesion}/asientos`);
  }

  // GET /salas (ADMIN y TAQUILLA)
  listarSalas(): Observable<Sala[]> {
    return this.http.get<Sala[]>(`${this.url}/salas`);
  }




  // GET /informes/ocupacion?fecha= (solo ADMIN)
  consultarOcupacion(fecha: string): Observable<Ocupacion[]> {
    const params = new HttpParams().set("fecha", fecha);
    return this.http.get<Ocupacion[]>(`${this.url}/informes/ocupacion`, { params });
  }

}
