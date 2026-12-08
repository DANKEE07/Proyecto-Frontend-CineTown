import { HttpInterceptorFn } from '@angular/common/http';
import { SesionUsuario } from '../models/usuario';


export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const datos = localStorage.getItem("usuario");
  const usuario: SesionUsuario | null = datos ? JSON.parse(datos) : null;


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


