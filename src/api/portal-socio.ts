import { apiFetch } from './http';
import { obtenerSesion } from '../utils/sesion';

export interface MembresiaSocio {
  plan: string;
  estado: 'Activo' | 'Inactivo';
  eliminado: boolean;
  vigente: boolean;
}

export interface ClaseSocio {
  id: string;
  nombre: string;
  instructor: string;
  horario: string;
  cupoMaximo: number;
  libres: number;
  inscrito: boolean;
}

export interface MiClase {
  id: string;
  nombre: string;
  horario: string;
  proximaSesion: string;
}

const token = () => obtenerSesion()?.token ?? null;

export const miMembresia = () => apiFetch<MembresiaSocio>('/portal-socio/membresia', { token: token() });
export const clasesDisponibles = () => apiFetch<ClaseSocio[]>('/portal-socio/clases', { token: token() });
export const misClases = () => apiFetch<MiClase[]>('/portal-socio/mis-clases', { token: token() });

export const inscribirseEnClase = (claseId: string) =>
  apiFetch<{ mensaje: string }>(`/portal-socio/clases/${claseId}/inscribirse`, { metodo: 'POST', token: token() });

export const cancelarInscripcion = (claseId: string) =>
  apiFetch<{ mensaje: string }>(`/portal-socio/clases/${claseId}/inscribirse`, { metodo: 'DELETE', token: token() });