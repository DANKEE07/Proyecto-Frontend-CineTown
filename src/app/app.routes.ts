import { Routes } from '@angular/router';
import { Cartelera } from './pages/cartelera/cartelera';
import { DetallePelicula } from './pages/detalle-pelicula/detalle-pelicula';
import { Sesiones } from './pages/sesiones/sesiones';
import { Login } from './pages/login/login';
import { CompraPage } from './pages/compra/compra';
import { MisCompras } from './pages/mis-compras/mis-compras';
import { Compras } from './pages/compras/compras';
import { AdminPeliculas } from './pages/admin-peliculas/admin-peliculas';
import { authGuard, rolGuard } from './guards/rol.guard';
import { AdminSesiones } from './pages/admin-sesiones/admin-sesiones';
import { AdminInformes } from './pages/admin-informes/admin-informes';
import { Inicio } from './pages/inicio/inicio';

export const routes: Routes = [
  // Públicas
  { path: "", component: Inicio },
  { path: "cartelera", component: Cartelera },
  { path: "pelicula/:id", component: DetallePelicula },
  { path: "sesiones", component: Sesiones },
  { path: "login", component: Login },

  // Solo con sesión iniciada
  { path: "compra", component: CompraPage, canActivate: [authGuard] },

  // Solo cliente
  { path: "mis-compras", component: MisCompras, canActivate: [rolGuard("CLIENTE")] },

  // Solo taquilla y admin
  { path: "compras", component: Compras, canActivate: [rolGuard("ADMIN", "TAQUILLA")] },

  // Solo admin
  { path: "admin/peliculas", component: AdminPeliculas, canActivate: [rolGuard("ADMIN")] },
  { path: "admin/sesiones", component: AdminSesiones, canActivate: [rolGuard("ADMIN")] },
  { path: "admin/informes", component: AdminInformes, canActivate: [rolGuard("ADMIN")] },

  { path: "**", redirectTo: "" }, // Cualquier ruta que esté mal devuelve a la cartelera
];
