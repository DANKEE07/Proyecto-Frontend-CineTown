import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Compra, CrearCompra } from '../models/compra';

@Injectable({
  providedIn: 'root',
})

export class CompraService {


  private http = inject(HttpClient);
  private url = environment.apiUrl;



  crearCompra(datos: CrearCompra): Observable<Compra> {
    return this.http.post<Compra>(`${this.url}/compras`, datos);
  }



  buscarPorCodigo(codigo: string): Observable<Compra> {
    return this.http.get<Compra>(`${this.url}/compras/${codigo}`);
  }



  cancelarCompra(codigo: string): Observable<Compra> {
    return this.http.patch<Compra>(`${this.url}/compras/${codigo}/cancelar`, {});
  }
}
