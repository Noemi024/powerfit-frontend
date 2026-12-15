export type Rol = 'administrativo' | 'socio';

export interface Sesion {
  usuario: string;
  rol: Rol;
  token: string;
}

const CLAVE_SESION = 'powerfit_sesion';

export function guardarSesion(sesion: Sesion) {
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
}

export function obtenerSesion(): Sesion | null {
  try {
    const raw = sessionStorage.getItem(CLAVE_SESION);
    return raw ? (JSON.parse(raw) as Sesion) : null;
  } catch {
    return null;
  }
}

export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
}