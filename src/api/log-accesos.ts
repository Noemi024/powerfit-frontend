import { apiFetch } from './http';
import { obtenerSesion } from '../utils/sesion';

export interface RegistroAccesoApi {
  id: string;
  usuario: string;
  rol: string;
  evento: 'Ingreso' | 'Salida';
  ip: string;
  navegador: string;
  fechaHora: string;
}

const token = () => obtenerSesion()?.token ?? null;

export const listarAccesos = (filtros: { desde?: string; hasta?: string; evento?: 'Ingreso' | 'Salida' }) => {
  const params = new URLSearchParams();
  if (filtros.desde) params.set('desde', filtros.desde);
  if (filtros.hasta) params.set('hasta', filtros.hasta);
  if (filtros.evento) params.set('evento', filtros.evento);
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch<RegistroAccesoApi[]>(`/log-accesos${query}`, { token: token() });
};