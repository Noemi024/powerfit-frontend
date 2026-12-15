import { apiFetch } from './http';
import { obtenerSesion } from '../utils/sesion';

export interface PagoApi {
  id: string;
  socio: { id: string; nombre: string; ci: string } | null;
  plan: string;
  monto: number;
  metodo: string;
  fecha: string;
  eliminado: boolean;
}

const token = () => obtenerSesion()?.token ?? null;

export const listarPagos = (eliminados: boolean) =>
  apiFetch<PagoApi[]>(`/pagos${eliminados ? '?eliminados=true' : ''}`, { token: token() });

export const registrarPago = (datos: { socioId: string; plan: string; metodo: string }) =>
  apiFetch<PagoApi>('/pagos', { metodo: 'POST', cuerpo: datos, token: token() });