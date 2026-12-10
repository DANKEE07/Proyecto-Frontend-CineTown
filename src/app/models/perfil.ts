import { Rol, SesionUsuario } from './usuario';



// Cada opción del menú de navegación
export interface OpcionMenu {
  texto: string;
  ruta: string;
}



// HERENCIA: Cliente, Taquilla y Admin comparten lo común (Perfil) y cada uno añade lo suyo.
// POLIMORFISMO: se trabaja siempre con un "Perfil" y, según de qué subclase sea,
// puedeComprar() y opcionesMenu() devuelven cosas distintas



export abstract class Perfil {
  constructor(public readonly username: string) {}



  // Cada subclase está obligada a decir cuál es su rol y si puede comprar
  abstract get rol(): Rol;
  abstract puedeComprar(): boolean;



  // Opciones de menú propias de cada perfil (las comunes se añaden en opcionesMenu)
  protected abstract opcionesPropias(): OpcionMenu[];



  // Menú completo: opciones públicas + las del perfil
  opcionesMenu(): OpcionMenu[] {
    return [
      { texto: "Cartelera", ruta: "/cartelera" },
      { texto: "Sesiones", ruta: "/sesiones" },
      ...this.opcionesPropias(),
    ];
  }
}




export class PerfilCliente extends Perfil {
  override get rol(): Rol {
    return "CLIENTE";
  }

  override puedeComprar(): boolean {
    return true;
  }

  protected override opcionesPropias(): OpcionMenu[] {
    return [{ texto: "Mis compras", ruta: "/mis-compras" }];
  }
}





// El personal (taquilla y administración) comparte las opciones de consulta de compras
export abstract class PerfilPersonal extends Perfil {
  protected override opcionesPropias(): OpcionMenu[] {
    return [
      { texto: "Todas las compras", ruta: "/compras" },
      { texto: "Buscar por código", ruta: "/compra" },
    ];
  }
}





export class PerfilTaquilla extends PerfilPersonal {
  override get rol(): Rol {
    return "TAQUILLA";
  }

  // La taquilla vende y cancela entradas
  override puedeComprar(): boolean {
    return true;
  }
}






export class PerfilAdmin extends PerfilPersonal {
  override get rol(): Rol {
    return "ADMIN";
  }

  // Coordinación gestiona, pero no vende (el backend lo rechazaría con un 403)
  override puedeComprar(): boolean {
    return false;
  }

  protected override opcionesPropias(): OpcionMenu[] {
    return [
      ...super.opcionesPropias(),
      { texto: "Películas", ruta: "/admin/peliculas" },
      { texto: "Programación", ruta: "/admin/sesiones" },
      { texto: "Informes", ruta: "/admin/informes" },
    ];
  }
}




// Crea el perfil que corresponde al rol que viene en la sesión
export function crearPerfil(sesion: SesionUsuario): Perfil {
  switch (sesion.rol) {
    case "ADMIN":
      return new PerfilAdmin(sesion.username);
    case "TAQUILLA":
      return new PerfilTaquilla(sesion.username);
    default:
      return new PerfilCliente(sesion.username);
  }
}
