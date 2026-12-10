import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { PeliculaService } from '../../services/pelicula.service';
import { SesionService } from '../../services/sesion.service';
import { Pelicula } from '../../models/pelicula';
import { Sesion } from '../../models/sesion';
import { formatearDuracion } from '../../utils/formato';
import { imagenPelicula } from '../../utils/imagenes';

@Component({
  selector: 'app-detalle-pelicula',
  imports: [FormsModule, DatePipe],
  templateUrl: './detalle-pelicula.html',
  styleUrl: './detalle-pelicula.css',
})


export class DetallePelicula implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);


  private peliculaService = inject(PeliculaService);
  private sesionService = inject(SesionService);


  // Detalles de la película
  pelicula = signal<Pelicula | null>(null);
  cargando = signal(true);
  error = signal(""); // Para que me devuelva a la página principal


  // Para ver las sesiones dentro de los detalles de la película
  sesiones = signal<Sesion[]>([]);
  cargandoSesiones = signal(false);
  errorSesiones = signal("");
  fecha = signal(new Date().toLocaleDateString("en-CA"));



  formatearDuracion = formatearDuracion;
  imagen = imagenPelicula;


  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get("id"));
    // snapshot.paramMap.get("id") coge el ID al que estoy accediendo



    this.peliculaService.buscarPorId(id).subscribe({
      next: (respuesta) => {
        this.pelicula.set(respuesta);
        this.cargando.set(false);

        // Cuando ya tenemos la película, hago que busque sus sesiones
        this.buscarSesiones(id);
      },

      error: () => {
        this.error.set("No se pudo encontrar la película");
        this.cargando.set(false);
      },
    });
  }



  buscarSesiones(id: number): void {
    this.cargandoSesiones.set(true);
    this.errorSesiones.set("");

    // Llamo al servicio listar (sesion.service) y le dígo que use como parámetro el id
    // y después el subscribe (esperando la respuesta de la petición que se ha hecho)
    this.sesionService.listar(this.fecha(), id).subscribe({
      next: (respuesta) => {
        this.sesiones.set(respuesta);
        this.cargandoSesiones.set(false);
      },



      error: () => {
        this.errorSesiones.set("No han podido cargar las sesiones");
        this.cargandoSesiones.set(false);
      },
    });
  }



  cambiarFecha(nuevaFecha: string): void {
    this.fecha.set(nuevaFecha);
    // Actualiza la fecha que hay en el signal de fecha

    const p = this.pelicula();
    if (p) {
      this.buscarSesiones(p.id);
    }
  }


  irAComprar(): void {
    const p = this.pelicula();

    if (p) {
      this.router.navigate(["/sesiones"], {
        queryParams: {
          fecha: this.fecha(),
          peliculaId: p.id,
        },
      });
    }
  }
}
