import { apiFetch } from './http';
import { obtenerSesion } from '../utils/sesion';

export interface ClaseApi {
  id: string;
  nombre: string;
  instructor: string;
  horario: string;
  cupoMaximo: number;
  eliminada: boolean;
  inscritos: number;
  libres: number;
  sociosInscritos: { id: string; nombre: string }[];
}

export interface DatosClase {
  nombre: string;
  instructor: string;
  horario: string;
  cupoMaximo: number;
}

const token = () => obtenerSesion()?.token ?? null;

export const listarClases = (eliminadas: boolean, buscar?: string) => {
  const params = new URLSearchParams();
  if (eliminadas) params.set('eliminadas', 'true');
  if (buscar) params.set('buscar', buscar);
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch<ClaseApi[]>(`/clases${query}`, { token: token() });
};

export const crearClase = (datos: DatosClase) =>
  apiFetch<ClaseApi>('/clases', { metodo: 'POST', cuerpo: datos, token: token() });

export const actualizarClase = (id: string, datos: Partial<DatosClase>) =>
  apiFetch<ClaseApi>(`/clases/${id}`, { metodo: 'PATCH', cuerpo: datos, token: token() });

export const eliminarClase = (id: string) =>
  apiFetch<ClaseApi>(`/clases/${id}`, { metodo: 'DELETE', token: token() });

export const restaurarClase = (id: string) =>
  apiFetch<ClaseApi>(`/clases/${id}/restaurar`, { metodo: 'PATCH', token: token() });

export const inscribirSocio = (claseId: string, socioId: string) =>
  apiFetch<ClaseApi>(`/clases/${claseId}/inscribir/${socioId}`, { metodo: 'POST', token: token() });

export const quitarSocio = (claseId: string, socioId: string) =>
  apiFetch<ClaseApi>(`/clases/${claseId}/inscribir/${socioId}`, { metodo: 'DELETE', token: token() });