
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { DatosLogin, DatosRegistro, SesionUsuario } from '../models/usuario';

@Injectable({
  providedIn: 'root',
})


export class UsuarioService {


  private http = inject(HttpClient);
  private url = environment.apiUrl;




  login(datos: DatosLogin): Observable<SesionUsuario> {
    return this.http.post<SesionUsuario>(`${this.url}/auth/login`, datos).pipe(
      tap((usuario) => {
        localStorage.setItem("usuario", JSON.stringify(usuario));
        // Con el .pipe le puedo añadido una operación a lo que recibo del servidor (la operación sería hacer el login)
        // con el .tap hace que cuando recibimos una respuesta CORRECTA del servidor, pueda hacer algo con ella
        // (para no pasar a guardar los datos si están mal)
        // Con el localStorage guardo el usuario, y con el stringify lo convierto en texto
      }),
    );
  }




  // Llama al modelo de DatosRegistro (usuario.ts) y espera recibir los datos del usuario desde el Servidor
  registro(datos: DatosRegistro): Observable<SesionUsuario> {
    return this.http.post<SesionUsuario>(`${this.url}/auth/registro`, datos).pipe(
      tap((usuario) => {
        localStorage.setItem("usuario", JSON.stringify(usuario));
      }),
    );
  }
  // this.url es la URL base de la API, /auth/registro es la ruta que se encarga del registro en el servidor
  // datos es la información que se envía al servidor y SesionUsuario el tipo de respuesta que tiene que recibir





  obtenerUsuario(): SesionUsuario | null {
    const datos = localStorage.getItem("usuario");
    return datos ? JSON.parse(datos) : null;

    // Con el "const datos..." busco en el navegador si tenemos guardados los datos del usuario
    // y con el return hago que si los encuentra los devuelva, y si no, devuelva "null" (nada)
    // El JSON.parse convierte el texto que tenía guardado en un objeto, para poder utilizarlo en el código
  }





  cerrarSesion(): void {
    localStorage.removeItem("usuario");
  }
  // Este simplemente elimina el usuario, así que cierra sesión
}


// JSON.stringify convierte un objeto en texto
// JSON.parse convierte un texto en un objeto
