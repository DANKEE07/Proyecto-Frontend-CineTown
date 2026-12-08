import { HttpInterceptorFn } from '@angular/common/http';
import { SesionUsuario } from '../models/usuario';


export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // req es la petición HTTP que Angular envía al Servidor, next hace que continúe con el envío de la petición


  const datos = localStorage.getItem("usuario");
  const usuario: SesionUsuario | null = datos ? JSON.parse(datos) : null;
  // Si hay datos se usa el JSON.parse(datos), si no se le asigna null (esto es lo del operador terniario)


  if (usuario && usuario.token) {
    const peticion = req.clone({
      setHeaders: {
        Authorization: `Bearer ${usuario.token}`,
      },
    });

    return next(peticion);
  }

  return next(req);
};


