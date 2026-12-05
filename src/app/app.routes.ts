import { Routes } from '@angular/router';
import { Cartelera } from './pages/cartelera/cartelera';

export const routes: Routes = [
  { path: "", component: Cartelera },
  { path: "**", redirectTo: "" }, // Cualquier ruta que esté mal devuelve a la cartelera
];
