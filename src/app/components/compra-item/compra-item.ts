import { Component, input, output } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Compra } from '../../models/compra';


// Tarjeta que muestra una compra (en el html lo pone, que es una tarjeta)
//  input() recibe la compra y si se puede cancelar
//  output() avisa a la página cuando se pulsa "Cancelar"

@Component({
  selector: 'app-compra-item',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './compra-item.html',
})

export class CompraItem {

  compra = input.required<Compra>();
  puedeCancelar = input(false);
  cancelar = output<string>();



  pedirCancelacion(): void {
    // confirm() abre un cuadro de Aceptar / Cancelar del navegador
    if (confirm("¿Seguro que quieres cancelar esta compra?")) {
      this.cancelar.emit(this.compra().codigo);
    }
  }
}
