// Las fotos están en public/imagenes/peliculas, se elige la foto buscando una palabra clave en el título,
// así no hace falta cambiar nada en la base de datos ni en el backend.
const IMAGENES: { clave: string; archivo: string }[] = [
  { clave: 'godzilla', archivo: 'SHINGODZILLA.jpg' },
  { clave: 'chainsaw', archivo: 'CSMREZEARC.jpg' },
  { clave: 'batman', archivo: 'BATMANDARKNIGHT.jpg' },
  { clave: 'anillos', archivo: 'EL SEÑOR DE LOS FRENILLOS.jpg' },
  { clave: 'freddy', archivo: 'FNAF1.jpg' },
  { clave: 'fnaf', archivo: 'FNAF1.jpg' },
  { clave: 'joker', archivo: 'JOKER.jpg' },
  { clave: 'matrix', archivo: 'MATRIX.jpg' },
  { clave: 'top gun', archivo: 'TOP GUN.jpg' },
];

export const IMAGEN_POR_DEFECTO = "imagenes/logo/LOGO%20CINETOWN%20(SIN%20FONDO).png";


// Quita mayúsculas y tildes para comparar: "El Señor" -> "el senor"
function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}


// Devuelve la ruta de la foto de una película según su título
export function imagenPelicula(titulo: string): string {
  const buscado = normalizar(titulo);
  const encontrada = IMAGENES.find((i) => buscado.includes(i.clave));
  // encodeURIComponent convierte espacios y la Ñ en algo válido para una URL
  return encontrada ? `imagenes/peliculas/${encodeURIComponent(encontrada.archivo)}` : IMAGEN_POR_DEFECTO;
}
