import { Compra } from '../models/compra';
import { Ocupacion } from '../models/sesion';





// Fecha de hoy (en formato año-mes-día)
export function hoyIso(): string {
  return new Date().toLocaleDateString("en-CA");
}




// Redondea a 2 decimales para no mostrar 12.600000000001 €
export function redondear(valor: number, decimales = 2): number {
  const factor = 10 ** decimales;
  return Math.round(valor * factor) / factor;
}




// Suma lo gastado, contando solo las compras confirmadas (las canceladas no cuentan)
export function totalGastado(compras: Compra[]): number {
  return redondear(
    compras.filter((c) => c.estado === "CONFIRMADA").reduce((suma, c) => suma + c.precioTotal, 0),
  );
}




// Devuelve una copia ordenada con las compras (ordenadas por la más recientes primero)
export function ordenarPorFechaDesc(compras: Compra[]): Compra[] {
  return [...compras].sort((a, b) => b.fechaCompra.localeCompare(a.fechaCompra));
}




// Filtra por estado y por texto (busca en el código y en el email, sin distinguir mayúsculas)
export function filtrarCompras(compras: Compra[], texto: string, estado: string): Compra[] {
  const buscado = texto.trim().toLowerCase();
  return compras.filter(
    (c) =>
      (estado === "" || c.estado === estado) &&
      (buscado === "" ||
        c.codigo.toLowerCase().includes(buscado) ||
        c.email.toLowerCase().includes(buscado)),
  );
}




// Ordena las sesiones de más a menos ocupadas
export function ordenarPorOcupacion(lista: Ocupacion[]): Ocupacion[] {
  return [...lista].sort((a, b) => b.ocupacion - a.ocupacion);
}




// Media de ocupación de todas las sesiones
export function ocupacionMedia(lista: Ocupacion[]): number {
  if (lista.length === 0) return 0;
  return redondear(lista.reduce((suma, o) => suma + o.ocupacion, 0) / lista.length);
}
