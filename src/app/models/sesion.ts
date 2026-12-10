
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

// SalaDTO (GET /salas)
export interface Sala {
  id: number;
  numero: number;
  capacidad: number;
}

// CrearSesionDTO (POST /sesiones)
export interface CrearSesion {
  precioBase: number;
  fechaHoraInicio: string; // "2026-12-20T18:00:00"
  idSala: number;
  idPelicula: number;
}

// OcupacionDTO (GET /informes/ocupacion)
export interface Ocupacion {
  idSesion: number;
  pelicula: string;
  sala: number;
  entradasVendidas: number;
  ocupacion: number; // porcentaje 0-100
}

// AsientosDTO (GET /sesiones/{id}/asientos) asientos de la sala y cuáles están ocupados
export interface Asientos {
  capacidad: number;
  ocupados: number[];
}
