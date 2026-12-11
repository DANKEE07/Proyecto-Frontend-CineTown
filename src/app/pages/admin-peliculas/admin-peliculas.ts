import { MatSnackBar } from '@angular/material/snack-bar';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { PeliculaService } from '../../services/pelicula.service';
import { CrearPelicula, GeneroCartelera, Pelicula, Recaudacion } from '../../models/pelicula';
import { formatearDuracion } from '../../utils/formato';
import { mensajeError } from '../../utils/errores';

// Vista del ADMIN: alta, edición y retirada de películas, y su recaudación
@Component({
  selector: 'app-admin-peliculas',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-peliculas.html',
})

export class AdminPeliculas implements OnInit {
  private peliculaService = inject(PeliculaService);

  // Avisos emergentes de Angular Material
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);



  peliculas = signal<Pelicula[]>([]);
  generos = signal<GeneroCartelera[]>([]);
  cargando = signal(true);
  error = signal("");
  mensaje = signal("");




  // Si no es null, el formulario está editando esa película; si es null, está dando de alta una nueva
  editando = signal<Pelicula | null>(null);
  generosElegidos = signal<number[]>([]);
  // Recaudación consultada de cada película, guardada por id
  recaudaciones = signal<Record<number, Recaudacion>>({});



  clasificaciones = ["TP", "MAYORES_7", "MAYORES_12", "MAYORES_16", "MAYORES_18"];
  formatearDuracion = formatearDuracion;



  // Las validaciones coinciden con las del backend (CrearPeliculaDTO). La sinopsis admite 255 por la columna de la BD
  form = this.fb.nonNullable.group({
    titulo: ["", Validators.required],
    anio: [2026, [Validators.required, Validators.min(1888), Validators.max(2100)]],
    clasificacion: ["TP", Validators.required],
    duracion: [90, [Validators.required, Validators.min(1), Validators.max(300)]],
    sinopsis: ["", [Validators.required, Validators.maxLength(255)]],
  });





  ngOnInit(): void {
    this.cargarPeliculas();
    this.peliculaService.listarGeneros().subscribe({
      next: (lista) => this.generos.set(lista),
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }




  // La administración ve TODAS las películas, también las retiradas (activo = false)
  cargarPeliculas(): void {
    this.peliculaService.listar({}, 0, 100, false).subscribe({
      next: (respuesta) => {
        this.peliculas.set(respuesta.content);
        this.cargando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(mensajeError(e));
        this.cargando.set(false);
      },
    });
  }




  // Marca o desmarca un género de la película
  alternarGenero(id: number): void {
    this.generosElegidos.update((lista) =>
      lista.includes(id) ? lista.filter((g) => g !== id) : [...lista, id],
    );
  }





  // Rellena el formulario con los datos de la película que se va a editar
  editar(p: Pelicula): void {
    this.editando.set(p);
    this.form.patchValue({
      titulo: p.titulo,
      anio: p.anio,
      clasificacion: p.clasificacion,
      duracion: p.duracion,
      sinopsis: p.sinopsis,
    });


    this.generosElegidos.set(p.generos.map((g) => g.id));
    this.mensaje.set("");
    this.error.set("");
    window.scrollTo(0, 0);
  }




  // Vuelve al formulario de alta, vacío
  limpiarFormulario(): void {
    this.editando.set(null);
    this.form.reset({ titulo: "", anio: 2026, clasificacion: "TP", duracion: 90, sinopsis: "" });
    this.generosElegidos.set([]);
  }



  guardar(): void {
    this.error.set("");
    this.mensaje.set("");



    if (this.form.invalid || this.generosElegidos().length === 0) {
      this.form.markAllAsTouched(); // fuerza a mostrar los errores de cada campo
      if (this.generosElegidos().length === 0) this.error.set("Elige al menos un género");
      return;
    }



    const datos: CrearPelicula = { ...this.form.getRawValue(), generos: this.generosElegidos() };
    const editada = this.editando();




    // Si estamos editando se usa PUT si no, POST
    const peticion = editada
      ? this.peliculaService.modificar(editada.id, datos)
      : this.peliculaService.crear(datos);



    peticion.subscribe({
      next: () => {
        this.snack.open(editada ? "Película modificada correctamente" : "Película creada correctamente", "Cerrar", { duration: 4000 });
        this.limpiarFormulario();
        this.cargarPeliculas();
      },
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }




  // PATCH: pone o retira la película de la cartelera
  alternarCartelera(p: Pelicula): void {
    this.error.set("");
    this.mensaje.set("");
    this.peliculaService.cambiarCartelera(p.id, !p.activo).subscribe({
      next: (actualizada) => {
        this.peliculas.update((lista) => lista.map((x) => (x.id === actualizada.id ? actualizada : x)));
        this.snack.open(actualizada.activo ? "Película puesta en cartelera" : "Película retirada de cartelera", "Cerrar", { duration: 4000 });
      },
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }




  verRecaudacion(p: Pelicula): void {
    this.peliculaService.recaudacion(p.id).subscribe({
      next: (r) => {
        // Sin ventas el backend puede devolver null o campos a null: se muestra como 0
        const datos: Recaudacion = r ?? { entradasVendidas: 0, recaudacionTotal: 0 };
        this.recaudaciones.update((mapa) => ({ ...mapa, [p.id]: datos }));
      },
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }
}
