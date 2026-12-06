import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { FiltrosPelicula, GeneroCartelera, Pagina, Pelicula } from '../models/pelicula';


// Injectable que conecta con la API para ver la información sobre las películas y géneros


@Injectable({ providedIn: "root" })
export class PeliculaService {


  private http = inject(HttpClient); // Para que me deje hacerle GET, POST, PUT, DELETE al backend
  private url = environment.apiUrl; // Para guardar la dirección del backend


  // GET /peliculas con paginación y filtros


  listar(filtros: FiltrosPelicula, pagina: number, tamano = 6): Observable<Pagina<Pelicula>> {

    let params = new HttpParams().set("page", pagina).set("size", tamano).set("activo", true); // El Cliente solo ve lo que está en cartelera
    // El HttpParams es para que le pueda meter parámetros (/peliculas?page=0&size=6&activo=true)


    if (filtros.titulo) params = params.set("titulo", filtros.titulo);
    if (filtros.genero) params = params.set("genero", filtros.genero);
    if (filtros.clasificacion) params = params.set("clasificacion", filtros.clasificacion);
    // Si se ha seleccionado algún filtro, se añade al parámetro de la petición


    return this.http.get<Pagina<Pelicula>>(`${this.url}/peliculas`, { params });
  }




// GET /generos
  listarGeneros(): Observable<GeneroCartelera[]> {
    return this.http.get<GeneroCartelera[]>(`${this.url}/generos`);
  }



  // Para mostrar películas individualmente (/peliculas/{id})
  buscarPorId(id: number): Observable<Pelicula> {
    return this.http.get<Pelicula>(`${this.url}/peliculas/${id}`);
  }



}
