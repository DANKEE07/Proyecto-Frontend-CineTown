import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SesionService } from '../../services/sesion.service';
import { CompraService } from '../../services/compra.service';
import { UsuarioService } from '../../services/usuario.service';
import { Sesion } from '../../models/sesion';
import { CrearCompra } from '../../models/compra';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-sesiones',
  imports: [FormsModule],
  templateUrl: './sesiones.html',
  styleUrl: './sesiones.css',
})


export class Sesiones implements OnInit {


  private sesionService = inject(SesionService);
  private compraService = inject(CompraService);
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);


  peliculaId = signal<number | null>(null);


  sesiones = signal<Sesion[]>([]);
  fecha = signal("");
  cargando = signal(false);
  error = signal("");



  // Datos del formulario de compra
  sesionSeleccionada = signal<number | null>(null);
  numEntradas = 1;
  email = "";



  mensajeCompra = signal("");
  errorCompra = signal("");



  ngOnInit(): void {


    // Para que se asigne la fecha y el ID de la película en la tabla de sesiones
    const fechaParam = this.route.snapshot.queryParamMap.get("fecha");
    const peliculaParam = this.route.snapshot.queryParamMap.get("peliculaId");



    this.fecha.set(fechaParam || new Date().toLocaleDateString("en-CA"));
    this.peliculaId.set(peliculaParam ? Number(peliculaParam) : null);

    this.buscar();
  }



  buscar(): void {
    this.cargando.set(true);
    this.error.set("");



    this.sesionService.listar(this.fecha(), this.peliculaId() ?? undefined).subscribe({
      next: (respuesta) => {
        this.sesiones.set(respuesta);
        this.cargando.set(false);
      },


      error: () => {
        this.error.set("No se han podido mostrar las sesiones");
        this.cargando.set(false);
      },
    });
  }



  comprar(s: Sesion): void {
    const usuario = this.usuarioService.obtenerUsuario();



    // Compruebo si hay un usuario conectado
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



    this.compraService.crearCompra(datos, usuario.token).subscribe({
      next: (respuesta) => {
        this.mensajeCompra.set("Compra realizada correctamente. Código: " + respuesta.codigo);

        this.sesionSeleccionada.set(null);
        this.numEntradas = 1;
        this.email = "";

        // Actualizo las sesiones para mostrar las plazas restantes
        this.buscar();
      },


      error: (error) => {
        console.log("Error al comprar:", error);

        this.errorCompra.set(
          "Error " + error.status + ": " + (error.error?.message || error.message),
        );
      },
    });
  }
}
