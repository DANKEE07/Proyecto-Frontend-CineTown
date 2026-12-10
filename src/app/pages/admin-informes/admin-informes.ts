import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { SesionService } from '../../services/sesion.service';
import { Ocupacion } from '../../models/sesion';
import { mensajeError } from '../../utils/errores';
import { hoyIso, ocupacionMedia, ordenarPorOcupacion } from '../../utils/calculos';

// Vista del ADMIN del informe de ocupación por sesión de un día
@Component({
  selector: 'app-admin-informes',
  imports: [DecimalPipe],
  templateUrl: './admin-informes.html',
})
export class AdminInformes implements OnInit {
  private sesionService = inject(SesionService);


  fecha = signal(hoyIso());
  datos = signal<Ocupacion[]>([]);
  cargando = signal(false);
  error = signal("");



  // Valores calculados a partir de los datos (se actualizan solos)
  ordenadas = computed(() => ordenarPorOcupacion(this.datos()));
  media = computed(() => ocupacionMedia(this.datos()));
  totalEntradas = computed(() => this.datos().reduce((suma, o) => suma + o.entradasVendidas, 0));



  ngOnInit(): void {
    this.consultar();
  }



  consultar(): void {
    this.cargando.set(true);
    this.error.set("");
    this.sesionService.consultarOcupacion(this.fecha()).subscribe({
      next: (lista) => {
        this.datos.set(lista);
        this.cargando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(mensajeError(e));
        this.cargando.set(false);
      },
    });
  }
}
