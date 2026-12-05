// Para que no mostrase que a una película dura 200 minutos, hice esta función que
// convierte minutos en horas: 148 (min) -> "2 h 28 min"


export function formatearDuracion(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return horas > 0 ? `${horas} h ${resto} min` : `${resto} min`;
}

// Principalmente es un export para que se pueda usar desde otros archivos, luego la función recibe los minutos como un número
// y luego lo calcula (con el "horas" divide los minutos entre 60 y redondea hacia abajo), luego con el "resto" calcula los minutos restantes.
