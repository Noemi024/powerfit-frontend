import { apiFetch } from './http';
import { obtenerSesion } from '../utils/sesion';

// Forma de un socio tal como lo devuelve el backend
export interface SocioApi {
  id: string;
  nombre: string;
  ci: string;
  telefono: string | null;
  plan: string;
  estado: 'Activo' | 'Inactivo';
  eliminado: boolean;
  usuario: string | null;
  creadoEn: string;
}

export interface NuevoSocioDto {
  nombre: string;
  ci: string;
  telefono?: string;
  usuario: string;
  correo: string;
  clave: string;
}

// Lee el token de la sesión actual para mandarlo con cada petición
const token = () => obtenerSesion()?.token ?? null;

export const listarSocios = (eliminados: boolean, buscar?: string) => {
  const params = new URLSearchParams();
  if (eliminados) params.set('eliminados', 'true');
  if (buscar) params.set('buscar', buscar);
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch<SocioApi[]>(`/socios${query}`, { token: token() });
};

export const actualizarSocio = (id: string, datos: Partial<Pick<SocioApi, 'nombre' | 'ci' | 'telefono' | 'plan' | 'estado'>>) =>
  apiFetch<SocioApi>(`/socios/${id}`, { metodo: 'PATCH', cuerpo: datos, token: token() });

export const eliminarSocio = (id: string) =>
  apiFetch<SocioApi>(`/socios/${id}`, { metodo: 'DELETE', token: token() });

export const restaurarSocio = (id: string) =>
  apiFetch<SocioApi>(`/socios/${id}/restaurar`, { metodo: 'PATCH', token: token() });

// Registro completo: crea la cuenta de acceso y el socio en un solo paso
export const registrarSocio = (datos: NuevoSocioDto) =>
  apiFetch<{ socio: { id: string } }>('/auth/registro', { metodo: 'POST', cuerpo: datos });