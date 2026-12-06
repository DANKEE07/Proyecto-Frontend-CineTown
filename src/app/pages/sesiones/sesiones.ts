import { Component, OnInit, inject, signal } from '@angular/core';
import { SesionService } from '../../services/sesion.service';
import { Sesion } from '../../models/sesion';

@Component({
  selector: 'app-sesiones',
  imports: [],
  templateUrl: './sesiones.html',
  styleUrl: './sesiones.css',
})


export class Sesiones implements OnInit {
  private sesionService = inject(SesionService);



  sesiones = signal<Sesion[]>([]);
  fecha = signal("");
  cargando = signal(false);
  error = signal("");



  ngOnInit(): void {
    // Al entrar en la página selecciona la fecha de hoy
    this.fecha.set(new Date().toLocaleDateString("en-CA"));
    this.buscar();
  }



  buscar(): void {
    this.cargando.set(true);
    this.error.set("");




    this.sesionService.listar(this.fecha()).subscribe({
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
}
