// Dirección del backend. Si después la cambias, se toma de la variable VITE_API_URL.
const API_URL =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.status = status;
  }
}

interface OpcionesApi {
  metodo?: string;
  cuerpo?: unknown;
  token?: string | null;
}

// Hace la petición al backend y convierte los errores en mensajes legibles
export async function apiFetch<T>(ruta: string, opciones: OpcionesApi = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opciones.token) {
    headers.Authorization = `Bearer ${opciones.token}`;
  }

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: opciones.metodo ?? 'GET',
    headers,
    body: opciones.cuerpo !== undefined ? JSON.stringify(opciones.cuerpo) : undefined,
  });

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    // Nest puede enviar el mensaje como texto o como lista de mensajes
    const mensaje = Array.isArray(datos.message)
      ? datos.message.join(' ')
      : datos.message ?? 'Ocurrió un error inesperado.';
    throw new ApiError(respuesta.status, mensaje);
  }

  return datos as T;
}