
export interface DatosLogin {
  username: string;
  password: string;
}

export interface DatosRegistro {
  username: string;
  password: string;
}

export interface SesionUsuario {
  token: string;
  id: number;
  username: string;
  rol: string;
}
