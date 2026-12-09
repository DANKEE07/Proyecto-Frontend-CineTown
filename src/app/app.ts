import { Component, signal, inject } from '@angular/core';
import { RouterLink, RouterOutlet, Router } from '@angular/router';
import { UsuarioService } from './services/usuario.service';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})

export class App {

  // Conecto UsuarioService para ver si hay algún usuario ya conectado
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);

  protected readonly title = signal("Proyecto-Frontend-CineTown");


  // Esto guarda los datos del usuario que ha iniciado sesión
  usuario = this.usuarioService.obtenerUsuario();


  // Y esto cierra la sesión, y al cerrarla te lleve de vuelta la página principal ("/")
  cerrarSesion(): void {
    this.usuarioService.cerrarSesion();
    this.usuario = null;
    this.router.navigate(["/"]);
  }
}
