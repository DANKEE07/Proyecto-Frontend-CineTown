import { Compra } from '../models/compra';
import { Ocupacion, PeliculaSesion, Sesion } from '../models/sesion';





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








// ----- Funciones para la pantalla de sesiones y el mapa de asientos -----

export const ASIENTOS_POR_FILA = 10;

// Un día para los botones de fecha
export interface Dia {
  iso: string; // 2026-12-09
  semana: string; // MIÉ
  numero: number; // 9
  mes: string; // DIC
}




// Los próximos "cantidad" días empezando por hoy

export function proximosDias(cantidad: number): Dia[] {
  const dias: Dia[] = [];
  for (let i = 0; i < cantidad; i++) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + i);
    dias.push({
      iso: fecha.toLocaleDateString("en-CA"),
      semana: fecha.toLocaleDateString("es-ES", { weekday: "short" }).replace(".", "").toUpperCase(),
      numero: fecha.getDate(),
      mes: fecha.toLocaleDateString("es-ES", { month: "short" }).replace(".", "").toUpperCase(),
    });
  }
  return dias;
}




// Una película con todas sus sesiones del día
export interface GrupoPelicula {
  pelicula: PeliculaSesion;
  sesiones: Sesion[];
}



// Agrupa las sesiones por película y las ordena por hora (agrupación con Map)
export function agruparPorPelicula(sesiones: Sesion[]): GrupoPelicula[] {
  const grupos = new Map<number, GrupoPelicula>();
  for (const s of sesiones) {
    const grupo = grupos.get(s.pelicula.id) ?? { pelicula: s.pelicula, sesiones: [] };
    grupo.sesiones.push(s);
    grupos.set(s.pelicula.id, grupo);
  }
  const lista = [...grupos.values()];
  lista.forEach((g) => g.sesiones.sort((a, b) => a.fechaHoraInicio.localeCompare(b.fechaHoraInicio)));
  return lista;
}





// Letra de una fila: 0 -> A, 1 -> B ...
export function letraFila(indice: number): string {
  return String.fromCharCode(65 + (indice % 26));
}





// Nombre de un asiento a partir de su número: 1 -> A1, 11 -> B1, 25 -> C5
export function etiquetaAsiento(numero: number): string {
  const fila = Math.floor((numero - 1) / ASIENTOS_POR_FILA);
  const columna = ((numero - 1) % ASIENTOS_POR_FILA) + 1;
  return letraFila(fila) + columna;
}
