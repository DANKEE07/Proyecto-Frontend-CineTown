import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { PeliculaService } from '../../services/pelicula.service';
import { FiltrosPelicula, GeneroCartelera, Pelicula } from '../../models/pelicula';
import { formatearDuracion } from '../../utils/formato';
import { imagenPelicula } from '../../utils/imagenes';

@Component({
  selector: 'app-cartelera',
  imports: [FormsModule, RouterLink, MatPaginatorModule],
  templateUrl: './cartelera.html',
  styleUrl: './cartelera.css',
})


export class Cartelera implements OnInit {


  private peliculaService = inject(PeliculaService);




  // Estas son variables para guardar información, Angular las revisa y actualiza automáticamente la pantalla cuando cambian
  peliculas = signal<Pelicula[]>([]);
  generos = signal<GeneroCartelera[]>([]);
  pagina = signal(0);
  totalPaginas = signal(0);
  totalPeliculas = signal(0);
  cargando = signal(false);
  error = signal("");
  // (Lo hago con signal porque es una variable que cuando cambia se actualiza la pantalla)



  // Objeto enlazado con el formulario de filtros
  filtros: FiltrosPelicula = { titulo: "", genero: "", clasificacion: "" };
  clasificaciones = ["TP", "MAYORES_7", "MAYORES_12", "MAYORES_16", "MAYORES_18"];





  // Para poder llamar a la función de "formato.ts" que hice anteriormente
  formatearDuracion = formatearDuracion;
  // Para mostrar la foto de cada película según su título
  imagen = imagenPelicula;



  // Se ejecuta solo cuando Angular abre el componente, le pongo dentro "cargarPeliculas" y "cargarGeneros" para que
  //  le pida esos datos (las películas y los géneros) al backend
  ngOnInit(): void {
    this.cargarPeliculas();
    this.cargarGeneros();
  }




  cargarPeliculas(): void {
    this.cargando.set(true);
    this.error.set("");

    // La petición no se lanza hasta que se hace subscribe()
    this.peliculaService.listar(this.filtros, this.pagina()).subscribe({
      next: (respuesta) => {
        this.peliculas.set(respuesta.content);
        this.totalPaginas.set(respuesta.totalPages);
        this.totalPeliculas.set(respuesta.totalElements);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set("No se pudo cargar la cartelera");
        this.cargando.set(false);
      },
    });
  }




  cargarGeneros(): void {
    this.peliculaService.listarGeneros().subscribe({
      next: (lista) => this.generos.set(lista),
      error: () => console.warn("No se pudieron cargar los géneros"),
    });
  }

  // Se pulsa uno de los botones de género (el vacío es "Todas")
  elegirGenero(nombre: string): void {
    this.filtros.genero = nombre;
    this.buscar();
  }

  // Al filtrar vuelva a la primera página
  buscar(): void {
    this.pagina.set(0);
    this.cargarPeliculas();
  }




  // El paginador de Material avisa con un evento (page) y nos dice a qué página (pageIndex) se ha movido
  cambiarPagina(evento: PageEvent): void {
    this.pagina.set(evento.pageIndex);
    this.cargarPeliculas();
  }
}
