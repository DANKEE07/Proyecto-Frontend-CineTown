import { Routes } from '@angular/router';
import { Cartelera } from './pages/cartelera/cartelera';
import { DetallePelicula } from './pages/detalle-pelicula/detalle-pelicula';
import { Sesiones } from './pages/sesiones/sesiones';

export const routes: Routes = [
  { path: "", component: Cartelera },
  { path: "pelicula/:id", component: DetallePelicula },
  { path: "sesiones", component: Sesiones },
  { path: "**", redirectTo: "" }, // Cualquier ruta que esté mal devuelve a la cartelera
];
