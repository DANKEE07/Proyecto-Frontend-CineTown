// Roles que existen en el backend (son los mismos textos que guarda la columna "rol")
export type Rol = "ADMIN" | "TAQUILLA" | "CLIENTE";

export interface DatosLogin {
  username: string;
  password: string;
}

export interface DatosRegistro {
  username: string;
  password: string;
}

// SesionUsuarioDTO: lo que devuelve /auth/login y /auth/registro
export interface SesionUsuario {
  token: string;
  id: number;
  username: string;
  rol: Rol;
}
