import { MatSnackBar } from '@angular/material/snack-bar';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { CompraService } from '../../services/compra.service';
import { UsuarioService } from '../../services/usuario.service';
import { CompraItem } from '../../components/compra-item/compra-item';
import { Compra } from '../../models/compra';
import { mensajeError } from '../../utils/errores';
import { filtrarCompras, ordenarPorFechaDesc } from '../../utils/calculos';


// Vista del PERSONAL (taquilla y administración): todas las compras, con filtros
@Component({
  selector: 'app-compras',
  imports: [CompraItem],
  templateUrl: './compras.html',
})


export class Compras implements OnInit {
  private compraService = inject(CompraService);

  // Avisos Emergentes con Angular Material
  private snack = inject(MatSnackBar);
  private usuarioService = inject(UsuarioService);

  compras = signal<Compra[]>([]);
  cargando = signal(true);
  error = signal("");
  mensaje = signal("");


  // Filtros
  texto = signal("");
  estado = signal("");


  // La lista que se ve son todas las compras pasadas por los filtros
  visibles = computed(() => filtrarCompras(this.compras(), this.texto(), this.estado()));


  // Solo los perfiles que pueden comprar pueden cancelar (la taquilla sí, el administrador no)
  puedeCancelar = computed(() => this.usuarioService.perfil()?.puedeComprar() ?? false);



  ngOnInit(): void {
    this.compraService.listar().subscribe({
      next: (respuesta) => {
        this.compras.set(ordenarPorFechaDesc(respuesta));
        this.cargando.set(false);
      },

      error: (e: HttpErrorResponse) => {
        this.error.set(mensajeError(e));
        this.cargando.set(false);
      },
    });
  }




  cancelar(codigo: string): void {
    this.error.set("");
    this.mensaje.set("");
    this.compraService.cancelarCompra(codigo).subscribe({
      next: (actualizada) => {
        this.compras.update((lista) => lista.map((c) => (c.codigo === actualizada.codigo ? actualizada : c)));
        this.snack.open("Compra cancelada correctamente.", "Cerrar", { duration: 4000 });
      },

      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }
}
