import { redondear } from '../utils/calculos';


// calcularTotal() es igual para todas, pero llama a precioUnitario(), que cada tarifa
// calcula a su manera (precio normal o con el descuento de los miércoles)



export abstract class Tarifa {
  abstract readonly nombre: string;
  abstract precioUnitario(precioBase: number): number;




  calcularTotal(precioBase: number, entradas: number): number {
    return redondear(this.precioUnitario(precioBase) * entradas);
  }
}





export class TarifaNormal extends Tarifa {
  override readonly nombre = 'Tarifa normal';
  override precioUnitario(precioBase: number): number {
    return precioBase;
  }
}




// Los miércoles es el día del espectador: 30 % de descuento (regla RN-07 del backend)
export class TarifaDiaEspectador extends Tarifa {
  override readonly nombre = 'Día del espectador (-30 %)';
  override precioUnitario(precioBase: number): number {
    return precioBase * 0.7;
  }
}





// Elige la tarifa según el día de la semana de la sesión (en JavaScript, el miércoles es el 3)
export function tarifaPara(fechaHoraInicio: string): Tarifa {
  const diaSemana = new Date(fechaHoraInicio).getDay();
  return diaSemana === 3 ? new TarifaDiaEspectador() : new TarifaNormal();
}
