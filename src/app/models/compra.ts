
export interface CrearCompra {
  idSesion: number;
  idUsuario: number;
  numEntradas: number;
  email: string;
  asientos?: number[]; // números de los asientos elegidos (opcional)
}


export interface Compra {
  id: number;
  codigo: string;
  fechaCompra: string;
  numEntradas: number;
  email: string;
  precioTotal: number;
  estado: string;
  idSesion: number;
  idUsuario: number;
}
