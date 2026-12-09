import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CompraService } from '../../services/compra.service';
import { UsuarioService } from '../../services/usuario.service';
import { Compra } from '../../models/compra';
import { Router } from '@angular/router';

@Component({
  selector: 'app-compra',
  imports: [FormsModule],
  templateUrl: './compra.html',
  styleUrl: './compra.css',
})
export class CompraPage {


  private compraService = inject(CompraService);
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);


  codigo = "";
  compra = signal<Compra | null>(null);
  error = signal("");
  mensaje = signal("");
  // Con el error y el mensaje, los voy dejando vacíos para tener ya creada las variables y que estén limpias
  // (si por ejemplo estuvieran más abajo, serviría para limpiar un mensaje de error anterior)
  // No lo había comentado en ningún archivo, y lo estoy usando bastante ya que es bastante útil




  buscar(): void {
    const usuario = this.usuarioService.obtenerUsuario();



    if (!usuario) {
      this.router.navigate(["/login"]);
      return;
    }



    this.error.set("");
    this.mensaje.set("");
    this.compra.set(null);



    this.compraService.buscarPorCodigo(this.codigo, usuario.token).subscribe({
      next: (respuesta) => {
        this.compra.set(respuesta);
      },


      error: (error) => {
        this.error.set(error.error?.message || "No se encontró la compra");
      },
    });
  }




  cancelar(): void {
    const usuario = this.usuarioService.obtenerUsuario();

    if (!usuario || !this.compra()) {
      return;
    }




    this.compraService.cancelarCompra(this.compra()!.codigo, usuario.token).subscribe({
      next: (respuesta) => {
        this.compra.set(respuesta);
        this.mensaje.set("La compra se ha cancelado correctamente");
      },


      error: (error) => {
        this.error.set(error.error?.message || "No se pudo cancelar la compra");
      },
    });
  }
}
