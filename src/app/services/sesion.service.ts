import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Sesion } from '../models/sesion';

@Injectable({
  providedIn: "root",
})

export class SesionService {


  private http = inject(HttpClient);
  private url = environment.apiUrl;


  // GET /sesiones con filtros opcionales
  listar(fecha: string, peliculaId?: number): Observable<Sesion[]> {
    // Me devuelve una lista de las sesiones
    let params = new HttpParams();


    if (fecha) params = params.set("fecha", fecha);
    if (peliculaId) params = params.set("peliculaId", peliculaId);


    return this.http.get<Sesion[]>(`${this.url}/sesiones`, { params });
  }
}
