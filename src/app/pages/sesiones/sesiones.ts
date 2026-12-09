import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EMPTY, Subject, catchError, merge, switchMap, timer } from 'rxjs';
import { SesionService } from '../../services/sesion.service';
import { CompraService } from '../../services/compra.service';
import { UsuarioService } from '../../services/usuario.service';
import { Sesion } from '../../models/sesion';
import { CrearCompra } from '../../models/compra';
import { tarifaPara } from '../../models/tarifa';
import { mensajeError } from '../../utils/errores';
import { hoyIso } from '../../utils/calculos';


// Cada cuántos milisegundos se vuelven a pedir las sesiones al servidor
const INTERVALO_REFRESCO_MS = 10000;

@Component({
  selector: 'app-sesiones',
  imports: [FormsModule, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './sesiones.html',
})


export class Sesiones implements OnInit {
  private sesionService = inject(SesionService);
  private compraService = inject(CompraService);
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);


  // Para saber si el usuario puede comprar (el perfil lo decide) o si hay alguien conectado
  usuario = this.usuarioService.usuario;
  perfil = this.usuarioService.perfil;


  peliculaId = signal<number | null>(null);
  sesiones = signal<Sesion[]>([]);
  fecha = signal("");
  cargando = signal(true);
  error = signal("");
  ultimaActualizacion = signal<Date | null>(null);


  // Cada vez que se hace next() en este Subject se vuelven a pedir las sesiones sin esperar al temporizador
  private recargar$ = new Subject<void>();


  // Datos del formulario de compra
  sesionSeleccionada = signal<number | null>(null);
  numEntradas = 1;
  email = "";
  mensajeCompra = signal('');
  errorCompra = signal('');


  ngOnInit(): void {
    // Para que se asigne la fecha y el ID de la película que vienen en la URL
    const fechaParam = this.route.snapshot.queryParamMap.get("fecha");
    const peliculaParam = this.route.snapshot.queryParamMap.get("peliculaId");
    this.fecha.set(fechaParam || hoyIso());
    this.peliculaId.set(peliculaParam ? Number(peliculaParam) : null);

    this.iniciarActualizacionAutomatica();
  }



// Vista que se actualiza sola
// timer(0, 10000) lo ejecuta al instante y luego cada 10 segundos, merge() lo junta con "recargar$"
// (el botón "Buscar" o una compra) switchMap cancela la petición anterior si aún no ha terminado
// takeUntilDestroyed para el temporizador al salir de la página



  private iniciarActualizacionAutomatica(): void {
    merge(timer(0, INTERVALO_REFRESCO_MS), this.recargar$)
      .pipe(
        switchMap(() =>
          this.sesionService.listar(this.fecha(), this.peliculaId() ?? undefined).pipe(
            // Si falla una petición se avisa, pero el temporizador sigue vivo
            catchError((e: HttpErrorResponse) => {
              this.error.set(mensajeError(e));
              this.cargando.set(false);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((respuesta) => {
        this.sesiones.set(respuesta);
        this.error.set("");
        this.cargando.set(false);
        this.ultimaActualizacion.set(new Date());
      });
  }




  // Botón "Buscar sesiones"
  buscar(): void {
    this.cargando.set(true);
    this.recargar$.next();
  }



  // Precio total estimado según la tarifa de ese día (clases Tarifa, lo que se pide en la tarea que tengo que usar polimorfismo)
  totalEstimado(s: Sesion): number {
    return tarifaPara(s.fechaHoraInicio).calcularTotal(s.precioBase, this.numEntradas);
  }




  nombreTarifa(s: Sesion): string {
    return tarifaPara(s.fechaHoraInicio).nombre;
  }




  comprar(s: Sesion): void {
    const usuario = this.usuario();
    if (!usuario) {
      this.router.navigate(["/login"]);
      return;
    }
    if (this.numEntradas < 1 || this.numEntradas > 10 || this.numEntradas > s.plazasDisponibles) {
      this.errorCompra.set("El número de entradas no es válido");
      return;
    }

    const datos: CrearCompra = {
      idSesion: s.id,
      idUsuario: usuario.id,
      numEntradas: this.numEntradas,
      email: this.email,
    };

    this.mensajeCompra.set("");
    this.errorCompra.set("");

    this.compraService.crearCompra(datos).subscribe({
      next: (respuesta) => {
        this.mensajeCompra.set("Compra realizada correctamente. Código: " + respuesta.codigo);
        this.sesionSeleccionada.set(null);
        this.numEntradas = 1;
        this.email = "";
        // Actualizo las sesiones al momento para mostrar las plazas restantes
        this.recargar$.next();
      },
      error: (e: HttpErrorResponse) => this.errorCompra.set(mensajeError(e)),
    });
  }
}
