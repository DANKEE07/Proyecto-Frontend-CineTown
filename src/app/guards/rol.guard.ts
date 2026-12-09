import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UsuarioService } from '../services/usuario.service';
import { Rol } from '../models/usuario';



// Deja pasar solo a usuarios con sesión iniciada; si no, los manda al login
export const authGuard: CanActivateFn = () => {
  const usuarioService = inject(UsuarioService);
  const router = inject(Router);
  // Devolver un UrlTree hace que el router redirija a esa ruta
  return usuarioService.usuario() ? true : router.createUrlTree(["/login"]);
};



// Deja pasar solo si el usuario tiene alguno de los roles indicados
export const rolGuard = (...roles: Rol[]): CanActivateFn => () => {
  const usuarioService = inject(UsuarioService);
  const router = inject(Router);
  if (!usuarioService.usuario()) return router.createUrlTree(["/login"]);
  return usuarioService.tieneRol(...roles) ? true : router.createUrlTree(["/"]);
};
