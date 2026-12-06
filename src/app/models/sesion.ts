
// PeliculaSesionDTO
export interface PeliculaSesion {
  id: number;
  titulo: string;
}


// SalaSesionDTO
export interface SalaSesion {
  id: number;
  numero: number;
}


// SesionDTO
export interface Sesion {
  id: number;
  pelicula: PeliculaSesion;
  sala: SalaSesion;
  plazasDisponibles: number;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  precioBase: number;
  precio: number;
}
