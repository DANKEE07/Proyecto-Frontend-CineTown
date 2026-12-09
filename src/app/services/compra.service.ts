import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Compra, CrearCompra } from '../models/compra';

// El token ya NO se pasa a mano, lo añade el interceptor (interceptors/auth.interceptor.ts)
@Injectable({
  providedIn: 'root',
})


export class CompraService {


  private http = inject(HttpClient);
  private url = environment.apiUrl;




  // POST /compras
  crearCompra(datos: CrearCompra): Observable<Compra> {
    return this.http.post<Compra>(`${this.url}/compras`, datos);
  }




  // GET /compras/{codigo}
  buscarPorCodigo(codigo: string): Observable<Compra> {
    return this.http.get<Compra>(`${this.url}/compras/${codigo}`);
  }




  // GET /compras un cliente recibe solo las suyas, el personal recibe todas
  listar(): Observable<Compra[]> {
    return this.http.get<Compra[]>(`${this.url}/compras`);
  }






  // PATCH /compras/{codigo}/cancelar
  cancelarCompra(codigo: string): Observable<Compra> {
    return this.http.patch<Compra>(`${this.url}/compras/${codigo}/cancelar`, {});
  }
}
