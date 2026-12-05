// Dirección base de la API. Es relativa porque el proxy (proxy.conf.json)
// redirige /api al backend de Spring Boot en el puerto 8083.

export const environment = {
  apiUrl: '/api/v1',
};
