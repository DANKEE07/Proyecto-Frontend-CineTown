import { MatSnackBar } from '@angular/material/snack-bar';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { EMPTY, Subject, catchError, merge, of, switchMap, timer } from 'rxjs';
import { SesionService } from '../../services/sesion.service';
import { CompraService } from '../../services/compra.service';
import { UsuarioService } from '../../services/usuario.service';
import { MapaAsientos } from '../../components/mapa-asientos/mapa-asientos';
import { Asientos, Sesion } from '../../models/sesion';
import { CrearCompra } from '../../models/compra';
import { tarifaPara } from '../../models/tarifa';
import { mensajeError } from '../../utils/errores';
import { agruparPorPelicula, etiquetaAsiento, hoyIso, proximosDias } from '../../utils/calculos';
import { imagenPelicula } from '../../utils/imagenes';

// Cada cuántos milisegundos se vuelven a pedir las sesiones y los asientos al servidor
const REFRESCO_SESIONES_MS = 10000;
const REFRESCO_ASIENTOS_MS = 3000;
const MAXIMO_ENTRADAS = 10;

@Component({
  selector: 'app-sesiones',
  imports: [FormsModule, DatePipe, DecimalPipe, MapaAsientos],
  templateUrl: './sesiones.html',
  styleUrl: './sesiones.css',
})

export class Sesiones implements OnInit {
  private sesionService = inject(SesionService);

  private snack = inject(MatSnackBar);
  private compraService = inject(CompraService);
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);



  usuario = this.usuarioService.usuario;
  perfil = this.usuarioService.perfil;
  imagen = imagenPelicula;



  // Botones de los próximos 7 días
  dias = proximosDias(7);



  // ----- Listado de sesiones -----
  peliculaId = signal<number | null>(null);
  sesiones = signal<Sesion[]>([]);
  fecha = signal("");
  cargando = signal(true);
  error = signal("");
  ultimaActualizacion = signal<Date | null>(null);



  // computed: las sesiones agrupadas por película (se recalcula sola cada vez que llegan sesiones nuevas)
  grupos = computed(() => agruparPorPelicula(this.sesiones()));



  // Cada next() de este Subject vuelve a pedir las sesiones sin esperar al temporizador
  private recargar$ = new Subject<void>();



  // ----- Compra con asientos -----
  idSeleccionada = signal<number | null>(null);
  seleccionada = computed(
    () => this.sesiones().find((s) => s.id === this.idSeleccionada()) ?? null,
  );


  asientos = signal<Asientos | null>(null);
  elegidos = signal<number[]>([]);
  aviso = signal("");
  email = "";
  mensajeCompra = signal("");
  errorCompra = signal("");



  // Nombres de los asientos elegidos: "A1, A2"
  etiquetas = computed(() =>
    [...this.elegidos()]
      .sort((a, b) => a - b)
      .map(etiquetaAsiento)
      .join(", "),
  );



  // Tarifa y total según el día de la sesión y el número de asientos elegidos
  tarifa = computed(() => {
    const s = this.seleccionada();
    return s ? tarifaPara(s.fechaHoraInicio) : null;
  });


  total = computed(() => {
    const s = this.seleccionada();
    return s && this.tarifa()
      ? this.tarifa()!.calcularTotal(s.precioBase, this.elegidos().length)
      : 0;
  });



  // toObservable convierte el signal "idSeleccionada" en un Observable
  // Cada vez que se elige otra sesión, switchMap cancela el temporizador anterior y empieza uno nuevo
  // que pide los asientos ocupados cada 3 segundos, así, si otra persona compra, se vé

  private flujoAsientos$ = toObservable(this.idSeleccionada).pipe(
    switchMap((id) =>
      id === null
        ? of(null)
        : timer(0, REFRESCO_ASIENTOS_MS).pipe(
            switchMap(() => this.sesionService.asientos(id).pipe(catchError(() => EMPTY))),
          ),
    ),
  );



  ngOnInit(): void {
    // La fecha y la película pueden venir en la URL (por ejemplo desde el detalle de una película)
    const fechaParam = this.route.snapshot.queryParamMap.get("fecha");
    const peliculaParam = this.route.snapshot.queryParamMap.get("peliculaId");
    this.fecha.set(fechaParam || hoyIso());
    this.peliculaId.set(peliculaParam ? Number(peliculaParam) : null);



    this.iniciarActualizacionSesiones();



    // takeUntilDestroyed para los temporizadores al salir de la página
    this.flujoAsientos$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((a) => this.recibirAsientos(a));
  }



// timer(0, 10000) hace que se actualice solo cada 10 segundos.
// merge() lo junta con recargar$ (cambio de día o compra realizada)
// switchMap cancela la petición anterior si aún no había terminado


  private iniciarActualizacionSesiones(): void {
    merge(timer(0, REFRESCO_SESIONES_MS), this.recargar$)
      .pipe(
        switchMap(() =>
          this.sesionService.listar(this.fecha(), this.peliculaId() ?? undefined).pipe(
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



  // Llega cada 3 segundos con los asientos ocupados de la sesión elegida
  private recibirAsientos(datos: Asientos | null): void {
    this.asientos.set(datos);
    if (!datos) return;



    // Si alguien acaba de ocupar un asiento que yo había marcado, se me quita y se me avisa
    const perdidos = this.elegidos().filter((n) => datos.ocupados.includes(n));
    if (perdidos.length > 0) {
      this.elegidos.update((lista) => lista.filter((n) => !perdidos.includes(n)));
      this.aviso.set(
        `Alguien acaba de ocupar: ${perdidos.map(etiquetaAsiento).join(", ")}, elige otro asiento.`,
      );
    }
  }



  elegirDia(iso: string): void {
    this.fecha.set(iso);
    this.idSeleccionada.set(null);
    this.cargando.set(true);
    this.recargar$.next();
  }



  // El horario ya ha pasado (hoy, hora anterior a la actual)
  haEmpezado(s: Sesion): boolean {
    return new Date(s.fechaHoraInicio).getTime() <= Date.now();
  }



  // Si se pulsa la hora de una sesión se abre el mapa de asientos
  elegirSesion(s: Sesion): void {
    this.mensajeCompra.set("");
    this.errorCompra.set("");

    if (!this.usuario()) {
      this.router.navigate(["/login"]);
      return;
    }



    // El perfil decide si puede comprar (el administrador no)
    if (!this.perfil()?.puedeComprar()) {
      this.errorCompra.set("Tu perfil no puede comprar entradas.");
      return;
    }
    this.idSeleccionada.set(s.id);
    this.asientos.set(null);
    this.elegidos.set([]);
    this.aviso.set('');
  }




  cerrarCompra(): void {
    this.idSeleccionada.set(null);
    this.elegidos.set([]);
  }




  // Marca o desmarca un asiento (llega desde el output())
  alternarAsiento(numero: number): void {
    this.aviso.set('');
    if (this.elegidos().includes(numero)) {
      this.elegidos.update((lista) => lista.filter((n) => n !== numero));
    } else if (this.elegidos().length >= MAXIMO_ENTRADAS) {
      this.aviso.set(`Máximo ${MAXIMO_ENTRADAS} entradas por compra.`);
    } else {
      this.elegidos.update((lista) => [...lista, numero]);
    }
  }




  comprar(): void {
    const s = this.seleccionada();
    const usuario = this.usuario();
    if (!s || !usuario) return;

    if (this.elegidos().length === 0) {
      this.errorCompra.set("Elige al menos un asiento.");
      return;
    }

    const datos: CrearCompra = {
      idSesion: s.id,
      idUsuario: usuario.id,
      numEntradas: this.elegidos().length,
      email: this.email,
      asientos: this.elegidos(),
    };

    this.mensajeCompra.set("");
    this.errorCompra.set("");



    this.compraService.crearCompra(datos).subscribe({
      next: (respuesta) => {
        this.snack.open(
          `Compra realizada. Código: ${respuesta.codigo} · Asientos: ${this.etiquetas()}`,
          'Cerrar',
          { duration: 5000 },
        );
        this.cerrarCompra();
        this.email = "";
        this.recargar$.next(); // actualiza al momento las plazas libres
      },
      // Si otra persona se adelantó, el servidor responde 409 y el mensaje se muestra aquí
      error: (e: HttpErrorResponse) => this.errorCompra.set(mensajeError(e)),
    });
  }
}
