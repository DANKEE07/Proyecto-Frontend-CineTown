import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Compra, CrearCompra } from '../models/compra';

@Injectable({
  providedIn: 'root',
})


export class CompraService {


  private http = inject(HttpClient);
  private url = environment.apiUrl;





  crearCompra(datos: CrearCompra, token: string): Observable<Compra> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      // El headers lo he tenido que añadir que para que haga efecto el JWT (del auth.interceptor),
      // El {token} es el JWT que se recibe y normalmente después de iniciar sesión
      // Authorization es donde se envía el token, y bearer indica que está utilizando un token de autenticación
    });

    return this.http.post<Compra>(`${this.url}/compras`, datos, { headers });
  }





  buscarPorCodigo(codigo: string, token: string): Observable<Compra> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.get<Compra>(`${this.url}/compras/${codigo}`, { headers });
  }






  cancelarCompra(codigo: string, token: string): Observable<Compra> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.patch<Compra>(`${this.url}/compras/${codigo}/cancelar`, {}, { headers });
  }
}
