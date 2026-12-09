
// aquí no se valida la firma (eso solo lo puede hacer el servidor), solo se lee la caducidad

export function leerDatosToken(token: string): { exp?: number } | null {
  try {
    const datos = token.split(".")[1];
    const base64 = datos.replace(/-/g, "+").replace(/_/g, "/");
    // base64 es un sistema de codificación, Base64 es un sistema para convertir datos en una cadena de caracteres
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

// true si el token ya ha caducado (o no se puede leer)
export function tokenCaducado(token: string): boolean {
  const datos = leerDatosToken(token);
  if (!datos?.exp) return true;
  // convierto la fecha de caducidad de segundos a milisegundos
  return datos.exp * 1000 <= Date.now();
}
