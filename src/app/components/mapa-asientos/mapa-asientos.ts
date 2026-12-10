import { Component, computed, input, output } from '@angular/core';
import { ASIENTOS_POR_FILA, etiquetaAsiento, letraFila } from '../../utils/calculos';

// Una fila del mapa: su letra y los números de sus asientos
interface Fila {
  letra: string;
  asientos: number[];
}


// Mapa de asientos
//  input() recibe cuántos asientos hay, cuáles están ocupados y cuáles ha elegido el usuario
//  output() avisa a la página cuando se pulsa un asiento libre (la página decide qué hacer)

@Component({
  selector: 'app-mapa-asientos',
  templateUrl: './mapa-asientos.html',
  styleUrl: './mapa-asientos.css',
})
export class MapaAsientos {

  capacidad = input.required<number>();
  ocupados = input<number[]>([]);
  seleccionados = input<number[]>([]);
  alternar = output<number>();



  // Reparte los asientos en filas de 10, Se recalcula solo si cambia la capacidad
  filas = computed<Fila[]>(() => {
    const total = this.capacidad();
    const filas: Fila[] = [];
    for (let inicio = 1; inicio <= total; inicio += ASIENTOS_POR_FILA) {
      const fin = Math.min(inicio + ASIENTOS_POR_FILA - 1, total);
      const asientos: number[] = [];
      for (let n = inicio; n <= fin; n++) asientos.push(n);
      filas.push({ letra: letraFila(filas.length), asientos });
    }
    return filas;
  });




  estaOcupado(numero: number): boolean {
    return this.ocupados().includes(numero);
  }




  estaElegido(numero: number): boolean {
    return this.seleccionados().includes(numero);
  }




  // Número dentro de la fila (1 a 10)
  columna(numero: number): number {
    return ((numero - 1) % ASIENTOS_POR_FILA) + 1;
  }




  // Texto para lectores de pantalla: "Asiento A3, libre"
  descripcion(numero: number): string {
    const estado = this.estaOcupado(numero) ? "ocupado" : this.estaElegido(numero) ? "elegido" : "libre";
    return `Asiento ${etiquetaAsiento(numero)}, ${estado}`;
  }




  pulsar(numero: number): void {
    // Un asiento ocupado no se puede elegir
    if (!this.estaOcupado(numero)) this.alternar.emit(numero);
  }
}
