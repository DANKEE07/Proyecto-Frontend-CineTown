import { MatSnackBar } from '@angular/material/snack-bar';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { PeliculaService } from '../../services/pelicula.service';
import { SesionService } from '../../services/sesion.service';
import { Pelicula } from '../../models/pelicula';
import { CrearSesion, Sala, Sesion } from '../../models/sesion';
import { mensajeError } from '../../utils/errores';
import { hoyIso } from '../../utils/calculos';


// Vista del ADMIN (programar sesiones y ver la programación de un día)
@Component({
  selector: 'app-admin-sesiones',
  imports: [ReactiveFormsModule, DatePipe, DecimalPipe],
  templateUrl: './admin-sesiones.html',
})
export class AdminSesiones implements OnInit {


  private peliculaService = inject(PeliculaService);


  // Avisos emergentes de Angular Material
  private snack = inject(MatSnackBar);
  private sesionService = inject(SesionService);
  private fb = inject(FormBuilder);


  peliculas = signal<Pelicula[]>([]);
  salas = signal<Sala[]>([]);
  sesiones = signal<Sesion[]>([]);
  fecha = signal(hoyIso());
  error = signal("");
  mensaje = signal("");



  // 0 significa "sin elegir" (es el valor de la primera opción de cada desplegable)
  form = this.fb.nonNullable.group({
    idPelicula: [0, [Validators.required, Validators.min(1)]],
    idSala: [0, [Validators.required, Validators.min(1)]],
    precioBase: [8, [Validators.required, Validators.min(0.01)]],
    fechaHoraInicio: ["", Validators.required],
  });





  ngOnInit(): void {
    // (Solo se pueden programar películas que estén en cartelera)
    this.peliculaService.listar({}, 0, 100, true).subscribe({
      next: (r) => this.peliculas.set(r.content),
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
    this.sesionService.listarSalas().subscribe({
      next: (lista) => this.salas.set(lista),
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
    this.cargarSesiones();
  }





  cargarSesiones(): void {
    this.sesionService.listar(this.fecha()).subscribe({
      next: (lista) => this.sesiones.set(lista),
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }




  cambiarFecha(nueva: string): void {
    this.fecha.set(nueva);
    this.cargarSesiones();
  }





  programar(): void {
    this.error.set("");
    this.mensaje.set("");

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valores = this.form.getRawValue();
    // <input type="datetime-local"> da "2026-12-20T18:00" y la API espera los segundos
    const inicio = valores.fechaHoraInicio.length === 16 ? valores.fechaHoraInicio + ":00" : valores.fechaHoraInicio;

    const datos: CrearSesion = {
      idPelicula: valores.idPelicula,
      idSala: valores.idSala,
      precioBase: valores.precioBase,
      fechaHoraInicio: inicio,
    };


    this.sesionService.crear(datos).subscribe({
      next: (creada) => {
        this.snack.open(`Sesión creada: ${creada.pelicula.titulo} en la sala ${creada.sala.numero}`, "Cerrar", { duration: 4000 });
        // Muestro el día de la sesión que se acaba de crear
        this.fecha.set(inicio.slice(0, 10));
        this.cargarSesiones();
      },

      // Aquí aparecen los mensajes del backend (solapamiento (409), fecha pasada (422))
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }
}
