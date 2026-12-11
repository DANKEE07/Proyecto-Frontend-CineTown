import { Component, signal, inject } from '@angular/core';
import { RouterLink, RouterOutlet, Router, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { UsuarioService } from './services/usuario.service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})

export class App {

  // Conecto UsuarioService para ver si hay algún usuario ya conectado
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);


  protected readonly title = signal("Proyecto-Frontend-CineTown");


  // El perfil (Cliente, Taquilla o Admin) de quien ha iniciado sesión, si no hay nadie es "null"
  perfil = this.usuarioService.perfil;


  // Y esto cierra la sesión, y al cerrarla te lleve de vuelta la página principal ("/")
  cerrarSesion(): void {
    this.usuarioService.cerrarSesion();
    this.router.navigate(["/"]);
  }
}
