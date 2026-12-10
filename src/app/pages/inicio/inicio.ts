import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subject, interval, startWith, switchMap } from 'rxjs';
import { PeliculaService } from '../../services/pelicula.service';
import { Pelicula } from '../../models/pelicula';
import { imagenPelicula } from '../../utils/imagenes';



// Cada cuántos milisegundos cambia la película destacada
const ROTACION_MS = 7000;

@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})

export class Inicio implements OnInit {
  private peliculaService = inject(PeliculaService);
  private destroyRef = inject(DestroyRef);


  peliculas = signal<Pelicula[]>([]);
  indice = signal(0);
  imagen = imagenPelicula;


  // La película destacada en este momento, se recalcula sola cuando cambia el índice o la lista
  destacada = computed(() => this.peliculas()[this.indice()] ?? null);


  // Lista de un solo elemento, sirve para que @for repinte y anime el bloque al cambiar de película
  destacadaLista = computed(() => {
    const p = this.destacada();
    return p ? [p] : [];
  });


  // Cada next() reinicia la cuenta atrás (cuando el usuario elige una película a mano)
  private reiniciar$ = new Subject<void>();



  ngOnInit(): void {
    this.peliculaService.listar({}, 0, 6).subscribe({
      next: (respuesta) => this.peliculas.set(respuesta.content),
      error: () => console.warn('No se pudo cargar la cartelera'),
    });

    // película destacada que rota, interval se ejecuta cada 7 segundos y avanza al siguiente
    // switchMap reinicia el intervalo cuando se pulsa un punto, para que no cambie justo después
    // (lo típico que le vas a dar click y en el último segundo cambia y te metes en una película que no querías)

    this.reiniciar$
      .pipe(
        startWith(undefined),
        switchMap(() => interval(ROTACION_MS)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.siguiente());
  }


  siguiente(): void {
    const total = this.peliculas().length;
    if (total > 0) this.indice.update((i) => (i + 1) % total);
  }



  // Se pulsa uno de los puntos del selector
  elegir(i: number): void {
    this.indice.set(i);
    this.reiniciar$.next();
  }



  // "Ciencia ficción / Acción" en mayúsculas
  generosTexto(p: Pelicula): string {
    return p.generos.map((g) => g.nombre).join(' / ').toUpperCase();
  }
}
