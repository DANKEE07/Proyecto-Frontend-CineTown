import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PeliculaService } from '../../services/pelicula.service';
import { Pelicula } from '../../models/pelicula';
import { formatearDuracion } from '../../utils/formato';

@Component({
  selector: 'app-detalle-pelicula',
  imports: [],
  templateUrl: './detalle-pelicula.html',
  styleUrl: './detalle-pelicula.css',
})



export class DetallePelicula implements OnInit {


  private route = inject(ActivatedRoute);
  private peliculaService = inject(PeliculaService);




  pelicula = signal<Pelicula | null>(null);
  cargando = signal(true);
  error = signal(""); // Devuelve a página principal



  formatearDuracion = formatearDuracion;




  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get("id"));
    // snapshot.paramMap.get("id") coge el ID al que estoy accediendo

    this.peliculaService.buscarPorId(id).subscribe({
      next: (respuesta) => {
        this.pelicula.set(respuesta);
        this.cargando.set(false);
      },

      error: () => {
        this.error.set('No se pudo encontrar la película');
        this.cargando.set(false);
      },
    });
  }
}
