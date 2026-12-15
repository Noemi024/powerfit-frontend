import { apiFetch } from './http';
import { obtenerSesion } from '../utils/sesion';

const token = () => obtenerSesion()?.token ?? null;

// Cierra la sesión en el servidor (registra la salida en el log)
export const cerrarSesionEnServidor = () =>
  apiFetch<{ mensaje: string }>('/auth/logout', { metodo: 'POST', token: token() });

// Recuperación de contraseña: paso 1, pedir código
export const solicitarCodigo = (identificador: string) =>
  apiFetch<{ mensaje: string; codigoDePrueba?: string; expiraEnMinutos?: number }>(
    '/auth/recuperar/solicitar',
    { metodo: 'POST', cuerpo: { identificador } },
  );

// Paso 2: verificar el código de 6 dígitos
export const verificarCodigo = (identificador: string, codigo: string) =>
  apiFetch<{ mensaje: string }>('/auth/recuperar/verificar', {
    metodo: 'POST',
    cuerpo: { identificador, codigo },
  });

// Paso 3: cambiar la contraseña
export const cambiarClave = (identificador: string, nuevaClave: string) =>
  apiFetch<{ mensaje: string }>('/auth/recuperar/cambiar', {
    metodo: 'POST',
    cuerpo: { identificador, nuevaClave },
  });