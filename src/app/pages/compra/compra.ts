import { MatSnackBar } from '@angular/material/snack-bar';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { CompraService } from '../../services/compra.service';
import { UsuarioService } from '../../services/usuario.service';
import { CompraItem } from '../../components/compra-item/compra-item';
import { Compra } from '../../models/compra';
import { mensajeError } from '../../utils/errores';

@Component({
  selector: 'app-compra',
  imports: [FormsModule, CompraItem],
  templateUrl: './compra.html',
})


export class CompraPage {

  private compraService = inject(CompraService);

  // Avisos emergentes de Angular Material

  private snack = inject(MatSnackBar);
  private usuarioService = inject(UsuarioService);


  codigo = "";
  compra = signal<Compra | null>(null);
  error = signal("");
  mensaje = signal("");
  // Con el error y el mensaje, los voy dejando vacíos para tener ya creada las variables y que estén limpias
  // (si por ejemplo estuvieran más abajo, serviría para limpiar un mensaje de error anterior)
  // No lo había comentado en ningún archivo, y lo estoy usando bastante ya que es bastante útil




  // Busca una compra por su código (el backend comprueba que un cliente solo vea las suyas)
  buscar(): void {
    this.error.set("");
    this.mensaje.set("");
    this.compra.set(null);





    // El token lo añade el interceptor, ya no hace falta pasarlo
    this.compraService.buscarPorCodigo(this.codigo.trim().toUpperCase()).subscribe({
      next: (respuesta) => this.compra.set(respuesta),
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }




  // ¿Puede este usuario cancelar? Lo decide su perfil
  puedeCancelar(): boolean {
    return this.usuarioService.perfil()?.puedeComprar() ?? false;
  }





  cancelar(codigo: string): void {
    this.compraService.cancelarCompra(codigo).subscribe({
      next: (respuesta) => {
        this.compra.set(respuesta);
        this.snack.open("La compra se ha cancelado correctamente", "Cerrar", { duration: 4000 });
      },
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }
}
