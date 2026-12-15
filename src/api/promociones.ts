import { apiFetch } from './http';
import { obtenerSesion } from '../utils/sesion';

export interface PromocionApi {
  id: string;
  titulo: string;
  descripcion: string | null;
  tipo: string;
  plan: string;
  inicio: string;
  fin: string;
  repetirAnual: boolean;
  eliminada: boolean;
  mes: number;
  estado: 'Vigente' | 'Programada' | 'Vencida';
}

export interface DatosPromocion {
  titulo: string;
  descripcion?: string;
  tipo: string;
  plan: string;
  inicio: string;
  fin: string;
  repetirAnual?: boolean;
}

const token = () => obtenerSesion()?.token ?? null;

export const listarPromociones = (eliminadas: boolean, buscar?: string) => {
  const params = new URLSearchParams();
  if (eliminadas) params.set('eliminadas', 'true');
  if (buscar) params.set('buscar', buscar);
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch<PromocionApi[]>(`/promociones${query}`, { token: token() });
};

export const crearPromocion = (datos: DatosPromocion) =>
  apiFetch<PromocionApi>('/promociones', { metodo: 'POST', cuerpo: datos, token: token() });

export const actualizarPromocion = (id: string, datos: Partial<DatosPromocion>) =>
  apiFetch<PromocionApi>(`/promociones/${id}`, { metodo: 'PATCH', cuerpo: datos, token: token() });

export const eliminarPromocion = (id: string) =>
  apiFetch<PromocionApi>(`/promociones/${id}`, { metodo: 'DELETE', token: token() });

export const restaurarPromocion = (id: string) =>
  apiFetch<PromocionApi>(`/promociones/${id}/restaurar`, { metodo: 'PATCH', token: token() });