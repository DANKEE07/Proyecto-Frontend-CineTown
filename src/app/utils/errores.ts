import { HttpErrorResponse } from '@angular/common/http';

// Si el backend envía un mensaje propio se usa ese, si no, se usa el código de error de abajo que sea

export function mensajeError(error: HttpErrorResponse, mensajes: Record<number, string> = {}): string {
  if (error.status === 0) return "No hay conexión con el servidor";

  const detalle = error.error?.detail;
  if (typeof detalle === "string" && detalle !== "") return detalle;

  if (mensajes[error.status]) return mensajes[error.status];

  switch (error.status) {
    case 400: return "Hay datos incorrectos. Revisa el formulario.";
    case 401: return "Tu sesión no es válida o ha caducado.";
    case 403: return "No tienes permiso para hacer esto.";
    case 404: return "No se ha encontrado lo que buscas.";
    case 409: return "La operación entra en conflicto con datos existentes.";
    case 422: return "La operación no es posible según las reglas del cine.";
    default: return "Ha ocurrido un error en el servidor. Inténtalo más tarde.";
  }
}
