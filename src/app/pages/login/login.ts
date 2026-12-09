import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { UsuarioService } from '../../services/usuario.service';
import { mensajeError } from '../../utils/errores';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})


export class Login {

  private usuarioService = inject(UsuarioService);
  private router = inject(Router);



  esRegistro = signal(false);
  // Hago que el signal sea (false) para que piense de primeras que no es un Registro, es un inicio de sesión
  // Y si sí acaba siendo un registro, el signal cambia a (true) y se guarda el usuario
  username = "";
  password = "";
  error = signal("");




  cambiarFormulario(): void {
    this.esRegistro.update((valor) => !valor);
    this.error.set("");
    // Esto es lo que hace que el valor de arriba cambie, cuando el Formulario cambia de "iniciar sesión" a "Registrarse"
  }




  enviar(): void {
    this.error.set("");
    const datos = { username: this.username, password: this.password };
    const peticion = this.esRegistro()
      ? this.usuarioService.registro(datos)
      : this.usuarioService.login(datos);
    // Esto es un operador ternario, es como un if / else. Si es "true" ejecuta lo que hay después del "?"
    // Si es false, lo que hay después del ":" (No sabía lo que era, pero me lo recomendó el WebStorm y lo busqué que era)




    peticion.subscribe({
      next: () => this.router.navigate(['/']),
      // Si recibo una respuesta correcta del servidor (se completa correctamente el registro o login)

      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
      // mensajeError usa el mensaje que envía el servidor ("Usuario o contraseña incorrectos", "Ese usuario ya existe"...)
    });
    // Uso un .subscribe() para suscribirme al Observable del UsuarioService
    // y esperar el resultado de lo que el Observable le hace la petición al servidor
  }
}
