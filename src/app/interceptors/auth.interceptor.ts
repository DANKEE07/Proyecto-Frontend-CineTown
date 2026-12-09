import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { UsuarioService } from '../services/usuario.service';


// Se ejecuta en todas las peticiones HTTP:
//  Si hay sesión, añade el "Authorization: Bearer <token>"
//  Si el servidor comenta que el token está caducado o es inválido cierra la sesión y manda al login

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const usuarioService = inject(UsuarioService);
  const router = inject(Router);
  const usuario = usuarioService.usuario();

  // Las peticiones son inmutables: hay que clonarlas para poder modificarlas
  const peticion = usuario
    ? req.clone({ setHeaders: { Authorization: `Bearer ${usuario.token}` } })
    : req;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      // Un 401 en /auth/ es "contraseña incorrecta", no una sesión caducada
      if (error.status === 401 && usuario && !req.url.includes("/auth/")) {
        usuarioService.cerrarSesion();
        router.navigate(["/login"]);
      }
      return throwError(() => error);
    }),
  );
};
