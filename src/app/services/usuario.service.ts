import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { DatosLogin, DatosRegistro, Rol, SesionUsuario } from '../models/usuario';
import { Perfil, crearPerfil } from '../models/perfil';
import { tokenCaducado } from '../utils/jwt';

const CLAVE_USUARIO = "usuario";

@Injectable({
  providedIn: 'root',
})

export class UsuarioService {
  private http = inject(HttpClient);
  private url = environment.apiUrl;




  // El usuario se guarda en un signal para que la pantalla se actualice sola al entrar o salir
  usuario = signal<SesionUsuario | null>(this.obtenerUsuario());


  // computed hace que se recalcule solo cuando cambia "usuario"
  perfil = computed<Perfil | null>(() => {
    const u = this.usuario();
    return u ? crearPerfil(u) : null;
  });




  login(datos: DatosLogin): Observable<SesionUsuario> {
    return this.http
      .post<SesionUsuario>(`${this.url}/auth/login`, datos)
      .pipe(tap((usuario) => this.guardarSesion(usuario)));
  }
  // Con el .pipe le puedo añadir una operación a lo que recibo del servidor (la operación sería hacer el login)
  // Con el .tap hace que cuando recibamos una respuesta correcta del servidor pueda hacer algo con ella
  // (para no pasar a guardar los datos si están mal)
  // Con el localStorage guardo el usuario, y con el stringify lo convierto en texto




  registro(datos: DatosRegistro): Observable<SesionUsuario> {
    return this.http
      .post<SesionUsuario>(`${this.url}/auth/registro`, datos)
      .pipe(tap((usuario) => this.guardarSesion(usuario)));
  }




  // Lee la sesión guardada en el navegador y si el token ya ha caducado, la borra
  obtenerUsuario(): SesionUsuario | null {
    const datos = localStorage.getItem(CLAVE_USUARIO);
    if (!datos) return null;
    try {
      const usuario: SesionUsuario = JSON.parse(datos);
      if (tokenCaducado(usuario.token)) {
        localStorage.removeItem(CLAVE_USUARIO);
        return null;
      }
      return usuario;
    } catch {
      localStorage.removeItem(CLAVE_USUARIO);
      return null;
    }
  }

  // Con el "const datos..." busco en el navegador si tenemos guardados los datos del
  // y con el return hago que si los encuentra los devuelva, y si no, devuelva "null" (nada)
  // El JSON.parse convierte el texto que tenía guardado en un objeto, para poder utilizarlo en el código




  // true si el usuario tiene alguno de los roles indicados
  tieneRol(...roles: Rol[]): boolean {
    const u = this.usuario();
    return u !== null && roles.includes(u.rol);
  }





  cerrarSesion(): void {
    localStorage.removeItem(CLAVE_USUARIO);
    this.usuario.set(null);
  }
  // Este simplementa cierra el usuario, así que elimina sesión



  // JSON.stringify convierte un objeto en texto
  // JSON.parse convierte un texto en un objeto





  private guardarSesion(usuario: SesionUsuario): void {
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
    this.usuario.set(usuario);
  }
}
