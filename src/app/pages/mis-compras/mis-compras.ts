import { MatSnackBar } from '@angular/material/snack-bar';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { CompraService } from '../../services/compra.service';
import { CompraItem } from '../../components/compra-item/compra-item';
import { Compra } from '../../models/compra';
import { mensajeError } from '../../utils/errores';
import { ordenarPorFechaDesc, totalGastado } from '../../utils/calculos';

// Vista del CLIENTE: sus compras y la cancelación
@Component({
  selector: 'app-mis-compras',
  imports: [CompraItem, RouterLink, DecimalPipe],
  templateUrl: './mis-compras.html',
})



export class MisCompras implements OnInit {
  private compraService = inject(CompraService);

  private snack = inject(MatSnackBar);

  compras = signal<Compra[]>([]);
  cargando = signal(true);
  error = signal("");
  mensaje = signal("");

  // computed hace que se recalcule solo cada vez que cambia la lista de compras
  gastado = computed(() => totalGastado(this.compras()));



  ngOnInit(): void {
    this.cargar();
  }


  cargar(): void {
    this.cargando.set(true);
    this.compraService.listar().subscribe({
      next: (respuesta) => {
        this.compras.set(ordenarPorFechaDesc(respuesta));
        this.cargando.set(false);
      },

      error: (e: HttpErrorResponse) => {
        this.error.set(mensajeError(e));
        this.cargando.set(false);
      },
    });
  }



  // Llega desde el output() con el código de la compra
  cancelar(codigo: string): void {
    this.error.set("");
    this.mensaje.set("");
    this.compraService.cancelarCompra(codigo).subscribe({
      next: (actualizada) => {
        // Sustituyo solo la compra cancelada en la lista, sin volver a pedirle tod0 al servidor
        this.compras.update((lista) => lista.map((c) => (c.codigo === actualizada.codigo ? actualizada : c)));
        this.snack.open("Compra cancelada, las entradas han vuelto a estar disponibles", "Cerrar", { duration: 4000 });
      },

      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }
}
