// Las interfaces copian el JSON del backend, son los mismos nombres que en los DTOs




// GeneroDTO
export interface Genero {
  id: number;
  nombre: string;
}



// GeneroCarteleraDTO (GET /generos)
export interface GeneroCartelera extends Genero {
  numeroPeliculasEnCartelera: number;
}




// PeliculaDTO
export interface Pelicula {
  id: number;
  activo: boolean;
  anio: number;
  titulo: string;
  clasificacion: string;
  duracion: number; // en minutos
  sinopsis: string;
  generos: Genero[];
}




// Respuesta paginada de Spring (solo los campos que uso)
export interface Pagina<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // página actual, que empieza en 0
}





// Filtros del listado (Todos son opcionales)
export interface FiltrosPelicula {
  titulo?: string;
  genero?: string; // el backend filtra por el NOMBRE del género
  clasificacion?: string;
}
