import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CrearPelicula } from '../models/pelicula';
import { FiltrosPelicula } from '../models/pelicula';
import { GeneroCartelera } from '../models/pelicula';
import { Pagina } from '../models/pelicula';
import { Pelicula } from '../models/pelicula';
import { Recaudacion } from '../models/pelicula';



// Injectable que conecta con la API para ver y gestionar las películas y los géneros
@Injectable({ providedIn: 'root' })
export class PeliculaService {

  private http = inject(HttpClient);
  private url = environment.apiUrl;




  // GET /peliculas con paginación y filtros
  // soloCartelera = true -> el público solo ve lo que está en cartelera; la administración lo pone a false
  listar(
    filtros: FiltrosPelicula,
    pagina: number,
    tamano = 6,
    soloCartelera = true,
  ): Observable<Pagina<Pelicula>> {
    let params = new HttpParams().set("page", pagina).set("size", tamano);
    if (soloCartelera) params = params.set("activo", true);

    if (filtros.titulo) params = params.set("titulo", filtros.titulo);
    if (filtros.genero) params = params.set("genero", filtros.genero);
    if (filtros.clasificacion) params = params.set("clasificacion", filtros.clasificacion);

    return this.http.get<Pagina<Pelicula>>(`${this.url}/peliculas`, { params });
  }




  // GET /generos
  listarGeneros(): Observable<GeneroCartelera[]> {
    return this.http.get<GeneroCartelera[]>(`${this.url}/generos`);
  }





  // GET /peliculas/{id}
  buscarPorId(id: number): Observable<Pelicula> {
    return this.http.get<Pelicula>(`${this.url}/peliculas/${id}`);
  }





  // POST /peliculas (solo ADMIN)
  crear(datos: CrearPelicula): Observable<Pelicula> {
    return this.http.post<Pelicula>(`${this.url}/peliculas`, datos);
  }





  // PUT /peliculas/{id} (solo ADMIN) sustituye todos los datos de la película
  modificar(id: number, datos: CrearPelicula): Observable<Pelicula> {
    return this.http.put<Pelicula>(`${this.url}/peliculas/${id}`, datos);
  }





  // PATCH /peliculas/{id}/cartelera (solo ADMIN) cambia solo el estado
  cambiarCartelera(id: number, activo: boolean): Observable<Pelicula> {
    return this.http.patch<Pelicula>(`${this.url}/peliculas/${id}/cartelera`, { activo });
  }





  // GET /peliculas/{id}/recaudacion (solo ADMIN)
  recaudacion(id: number): Observable<Recaudacion | null> {
    return this.http.get<Recaudacion | null>(`${this.url}/peliculas/${id}/recaudacion`);
  }
}
